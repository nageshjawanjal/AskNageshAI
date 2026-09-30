import { useEffect, useState } from 'react';

export const RESUME_LOADING_MESSAGES = [
  'Loading your resume...',
  'Reviewing your professional experience...',
  'Organizing your technical skills...',
  'Preparing your AI experience...',
  'Checking your education details...',
  'Putting everything together...',
  'Almost ready...',
];

const MESSAGE_DURATIONS = [
  1200,
  1800,
  2400,
  3000,
  4000,
  4000,
  4000,
];

function useResumeLoadingMessage(isLoading) {
  const [message, setMessage] = useState(
    RESUME_LOADING_MESSAGES[0]
  );

  useEffect(() => {
    if (!isLoading) {
      setMessage(RESUME_LOADING_MESSAGES[0]);
      return undefined;
    }

    let messageIndex = 0;
    let timerId;

    const showNextMessage = () => {
      messageIndex =
        (messageIndex + 1) %
        RESUME_LOADING_MESSAGES.length;

      setMessage(
        RESUME_LOADING_MESSAGES[messageIndex]
      );

      timerId = window.setTimeout(
        showNextMessage,
        MESSAGE_DURATIONS[messageIndex]
      );
    };

    timerId = window.setTimeout(
      showNextMessage,
      MESSAGE_DURATIONS[0]
    );

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isLoading]);

  return message;
}

export default useResumeLoadingMessage;
