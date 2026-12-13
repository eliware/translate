function writeDebugError({ debug, writeDebug, context, error }) {
  if (debug) writeDebug(`Debug ${context}: ${error.message}\n`);
}

export default writeDebugError;
