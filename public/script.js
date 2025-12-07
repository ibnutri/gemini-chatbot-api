// Get DOM elements
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Handle form submission
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Get and validate user input
  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat
  appendMessage('user', userMessage);
  
  // Clear input field
  input.value = '';
  
  // Disable form while processing
  setFormDisabled(true);
  
  // Show loading indicator
  const thinkingMessage = appendMessage('bot', null, true);
  
  try {
    // Send POST request to backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: [
          { role: 'user', content: userMessage }
        ]
      })
    });

    // Check if response is ok
    if (!response.ok) {
      throw new Error(`Server returned ${response.status}: ${response.statusText}`);
    }

    // Parse JSON response
    const data = await response.json();
    
    // Check if result exists in response
    if (data.result && data.result.trim()) {
      updateMessage(thinkingMessage, data.result);
    } else {
      updateMessage(thinkingMessage, 'Sorry, no response received.');
    }
  } catch (error) {
    // Handle errors
    console.error('Error communicating with server:', error);
    updateMessage(thinkingMessage, 'Failed to get response from server.');
  } finally {
    // Re-enable form
    setFormDisabled(false);
    input.focus();
  }
});

/**
 * Create a loading indicator element
 * @returns {HTMLElement} The loading indicator element
 */
function createLoadingIndicator() {
  const loadingDiv = document.createElement('div');
  loadingDiv.classList.add('loading-indicator');
  
  const dotsContainer = document.createElement('div');
  dotsContainer.classList.add('loading-dots');
  
  for (let i = 0; i < 3; i++) {
    const dot = document.createElement('div');
    dot.classList.add('loading-dot');
    dotsContainer.appendChild(dot);
  }
  
  loadingDiv.appendChild(dotsContainer);
  return loadingDiv;
}

/**
 * Append a new message to the chat box
 * @param {string} sender - 'user' or 'bot'
 * @param {string} text - Message content
 * @param {boolean} isLoading - Whether to show loading indicator
 * @returns {HTMLElement} The created message element
 */
function appendMessage(sender, text, isLoading = false) {
  const messageElement = document.createElement('div');
  messageElement.classList.add('message', sender);
  
  if (isLoading) {
    messageElement.appendChild(createLoadingIndicator());
  } else {
    // Render markdown for bot messages, plain text for user messages
    if (sender === 'bot' && typeof marked !== 'undefined') {
      messageElement.innerHTML = marked.parse(text);
    } else {
      messageElement.textContent = text;
    }
  }
  
  chatBox.appendChild(messageElement);
  scrollToBottom();
  return messageElement;
}

/**
 * Update an existing message element with new text
 * @param {HTMLElement} messageElement - The message element to update
 * @param {string} newText - New text content
 */
function updateMessage(messageElement, newText) {
  messageElement.innerHTML = '';
  
  // Render markdown for bot messages
  if (messageElement.classList.contains('bot') && typeof marked !== 'undefined') {
    messageElement.innerHTML = marked.parse(newText);
  } else {
    messageElement.textContent = newText;
  }
  
  scrollToBottom();
}

/**
 * Scroll chat box to the bottom
 */
function scrollToBottom() {
  chatBox.scrollTop = chatBox.scrollHeight;
}

/**
 * Enable or disable the form
 * @param {boolean} disabled - Whether to disable the form
 */
function setFormDisabled(disabled) {
  input.disabled = disabled;
  const submitButton = form.querySelector('button[type="submit"]');
  if (submitButton) {
    submitButton.disabled = disabled;
  }
}