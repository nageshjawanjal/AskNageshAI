import { useEffect, useState } from 'react';

const createResumeLoadingMessages = name => [
  `Loading ${name}'s resume...`,
  `Reviewing ${name}'s professional experience...`,
  `Organizing ${name}'s technical skills...`,
  `Preparing ${name}'s AI experience...`,
  `Checking ${name}'s education details...`,
  `Putting everything together...`,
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

function useResumeLoadingMessage(isLoading, name = 'Nagesh') {
  const resumeOwner = name?.trim()
    ? name.trim().split(/\s+/)[0]
    : 'Nagesh';

  const messages = createResumeLoadingMessages(resumeOwner);

  const [message, setMessage] = useState(
    messages[0]
  );

  useEffect(() => {
    if (!isLoading) {
      setMessage(messages[0]);
      return undefined;
    }

    let messageIndex = 0;
    let timerId;

    const showNextMessage = () => {
      messageIndex =
        (messageIndex + 1) %
        messages.length;

      setMessage(
        messages[messageIndex]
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
  }, [isLoading, name]);

  return message;
}

export default useResumeLoadingMessage;
