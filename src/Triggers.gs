function installInboxPilotTrigger() {
  // Avoid creating duplicate time-driven triggers.
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === 'runInboxPilot') ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger('runInboxPilot')
    .timeBased()
    .everyMinutes(IP.DEFAULT_TRIGGER_MINUTES)
    .create();
  Logger.log('InboxPilot trigger installed: every ' + IP.DEFAULT_TRIGGER_MINUTES + ' minutes.');
}

function removeInboxPilotTriggers() {
  ScriptApp.getProjectTriggers().forEach(trigger => {
    if (trigger.getHandlerFunction() === 'runInboxPilot') ScriptApp.deleteTrigger(trigger);
  });
  Logger.log('InboxPilot triggers removed.');
}

function resetInboxPilotProcessingState() {
  const p = PropertiesService.getScriptProperties();
  const all = p.getProperties();
  Object.keys(all).forEach(key => {
    if (key.startsWith(IP.MESSAGE_PREFIX) || key.startsWith(IP.FINGERPRINT_PREFIX) ||
        key === IP.CURSOR_KEY || key === IP.LAST_RUN_KEY) p.deleteProperty(key);
  });
  Logger.log('InboxPilot processing state reset. Configuration properties were preserved.');
}
