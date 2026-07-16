const fs = require('fs');
const path = require('path');

function renderTemplate(templateName, lang = 'en', variables = {}) {
  const supportedLangs = ['en', 'mr', 'hi'];
  const targetLang = supportedLangs.includes(lang) ? lang : 'en';

  const templatePath = path.join(__dirname, '..', 'templates', 'email', targetLang, `${templateName}.html`);

  try {
    if (!fs.existsSync(templatePath)) {
      console.warn(`Template [${templateName}] not found for language [${targetLang}]. Falling back to [en].`);
      const fallbackPath = path.join(__dirname, '..', 'templates', 'email', 'en', `${templateName}.html`);
      if (!fs.existsSync(fallbackPath)) {
        throw new Error(`Template [${templateName}] does not exist in fallback [en].`);
      }
      return renderContent(fallbackPath, variables);
    }
    return renderContent(templatePath, variables);
  } catch (err) {
    console.error(`Failed to render template ${templateName}:`, err.message);
    // Return safe fallback string representation of parameters
    return `<h3>Notification Alert</h3><p>${JSON.stringify(variables)}</p>`;
  }
}

function renderContent(filePath, variables) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Dynamic current year inject
  if (!variables.CurrentYear) {
    variables.CurrentYear = new Date().getFullYear();
  }

  // Replace token parameters {{Variable}}
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    content = content.replace(regex, value !== undefined && value !== null ? value : '');
  }

  return content;
}

module.exports = { renderTemplate };
