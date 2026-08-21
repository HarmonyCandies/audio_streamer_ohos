/**
 * Host-runnable model of AudioStreamerPlugin.onMethodCall("getSampleRate").
 *
 * Mirrors ohos/src/main/ets/components/plugin/AudioStreamerPlugin.ets:
 *   - audioCapturer starts as null and is created only when capture starts.
 *   - If capturer is null, complete MethodResult with UNAVAILABLE (same
 *     contract as Android; Dart docs: "Only available after sampling has
 *     started"). Never return a silent hang.
 *   - If getStreamInfo() rejects, complete MethodResult with an error.
 *   - Happy path still returns streamInfo.samplingRate unchanged.
 */

function handleGetSampleRate(audioCapturer, result) {
  const capturer = audioCapturer;
  if (capturer == null) {
    result.error("UNAVAILABLE", "AudioCapturer not initialized.", null);
    return Promise.resolve();
  }
  return Promise.resolve()
    .then(() => capturer.getStreamInfo())
    .then((streamInfo) => {
      result.success(streamInfo.samplingRate);
    }, (err) => {
      result.error("UNAVAILABLE", `Failed to get stream info: ${err}`, null);
    });
}

module.exports = { handleGetSampleRate };
