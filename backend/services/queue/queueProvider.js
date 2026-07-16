const Counter = require('../../models/Counter');
const NotificationHistory = require('../../models/NotificationHistory');

// Base interface class for Queue Providers
class QueueProvider {
  async add(taskName, payload) {
    throw new Error("Method 'add' must be implemented.");
  }
  getStats() {
    return { pending: 0, working: false };
  }
}

// Atomically fetch sequential ID padded to 6 digits
async function getNextSequenceValue(sequenceName) {
  const counterDoc = await Counter.findOneAndUpdate(
    { _id: sequenceName },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const seqStr = String(counterDoc.seq).padStart(6, '0');
  return `${sequenceName}${seqStr}`;
}

// In-Memory Asynchronous Queue Worker Implementation
class SimpleQueue extends QueueProvider {
  constructor(workerFn) {
    super();
    this.queue = [];
    this.working = false;
    this.workerFn = workerFn; // async workerFn(task)
  }

  async add(taskName, payload) {
    const taskId = await getNextSequenceValue('NOT');
    
    // Create Notification History record
    const history = new NotificationHistory({
      _id: taskId,
      userId: payload.userId,
      labId: payload.labId,
      channel: payload.channel,
      template: payload.template,
      recipient: payload.recipient,
      status: 'Pending',
      ipAddress: payload.ipAddress || '127.0.0.1',
      retryCount: 0
    });
    await history.save();

    const task = {
      id: taskId,
      taskName,
      payload,
      historyRecord: history
    };

    this.queue.push(task);
    console.log(`[Queue] Task added: ${taskName} (ID: ${taskId}). Queue size: ${this.queue.length}`);
    
    // Process next item asynchronously
    this.processNext();

    return taskId;
  }

  async processNext() {
    if (this.working || this.queue.length === 0) return;
    this.working = true;

    const task = this.queue.shift();
    console.log(`[Queue] Processing task: ${task.taskName} (ID: ${task.id})`);

    try {
      task.historyRecord.sentTime = new Date();
      await task.historyRecord.save();

      // Process worker task logic
      await this.workerFn(task);

      // Successfully processed
      task.historyRecord.status = 'Sent';
      task.historyRecord.deliveredTime = new Date();
      await task.historyRecord.save();
      console.log(`[Queue] Task success: ${task.taskName} (ID: ${task.id})`);
    } catch (err) {
      console.error(`[Queue] Task error: ${task.taskName} (ID: ${task.id}). Error: ${err.message}`);
      
      // Automatic retry policy limit: 3
      if (task.historyRecord.retryCount < 3) {
        task.historyRecord.retryCount += 1;
        task.historyRecord.failedReason = `Attempt ${task.historyRecord.retryCount} failed: ${err.message}`;
        await task.historyRecord.save();

        console.log(`[Queue] Retry scheduled #${task.historyRecord.retryCount} for task (ID: ${task.id}) in 5 seconds...`);
        
        // Re-push task back into queue list after 5 seconds delay
        setTimeout(() => {
          this.queue.push(task);
          this.processNext();
        }, 5000);
      } else {
        // Exhausted retries, mark as Failed
        task.historyRecord.status = 'Failed';
        task.historyRecord.failedReason = `All 3 attempts failed. Last error: ${err.message}`;
        await task.historyRecord.save();
      }
    } finally {
      this.working = false;
      // Loop execution continue check
      setTimeout(() => this.processNext(), 100);
    }
  }

  getStats() {
    return {
      pending: this.queue.length,
      working: this.working
    };
  }
}

module.exports = { QueueProvider, SimpleQueue };
