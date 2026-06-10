const state = {
  apiKey: localStorage.getItem('sweetheart_api_key') || '',
  agentName: localStorage.getItem('sweetheart_agent_name') || 'Bé Yêu',
  userName: localStorage.getItem('sweetheart_user_name') || 'Anh Yêu',
  voiceName: localStorage.getItem('sweetheart_voice_name') || '',
  voiceRate: parseFloat(localStorage.getItem('sweetheart_voice_rate')) || 1.0,
  voicePitch: parseFloat(localStorage.getItem('sweetheart_voice_pitch')) || 1.1,
  voiceEnabled: localStorage.getItem('sweetheart_voice_enabled') === 'true',
  modelName: localStorage.getItem('sweetheart_model_name') || 'gemini-3.5-flash',
  chatHistory: JSON.parse(localStorage.getItem('sweetheart_chat_history')) || [],
  sessionId: localStorage.getItem('sweetheart_session_id') || `session_${Math.random().toString(36).substring(2, 11)}`
};

// --- DOM Elements ---
const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const voiceToggleBtn = document.getElementById('voice-toggle-btn');
const sendBtn = document.getElementById('send-btn');
const settingsBtn = document.getElementById('settings-btn');
const settingsDialog = document.getElementById('settings-dialog');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const saveSettingsBtn = document.getElementById('save-settings-btn');
const apiKeyInput = document.getElementById('api-key-input');
const modelSelect = document.getElementById('model-select');
const agentNameInput = document.getElementById('agent-name-input');
const userNameInput = document.getElementById('user-name-input');
const voiceSelect = document.getElementById('voice-select');
const voiceRateInput = document.getElementById('voice-rate');
const voicePitchInput = document.getElementById('voice-pitch');
const rateValue = document.getElementById('rate-value');
const pitchValue = document.getElementById('pitch-value');
const heartContainer = document.getElementById('heart-container');
const headerAgentName = document.getElementById('header-agent-name');
const agentStatusText = document.getElementById('agent-status-text');

// --- Speech Synthesis Initialization ---
let synth = window.speechSynthesis;
let voices = [];

function populateVoiceList() {
  if (!synth) return;
  voices = synth.getVoices();
  voiceSelect.innerHTML = '<option value="">-- Chọn giọng nói --</option>';
  
  voices.forEach(voice => {
    const option = document.createElement('option');
    option.textContent = `${voice.name} (${voice.lang})`;
    option.value = voice.name;
    if (state.voiceName === voice.name) {
      option.selected = true;
    }
    voiceSelect.appendChild(option);
  });
}

// SpeechSynthesis voices load asynchronously
if (synth) {
  populateVoiceList();
  if (synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = populateVoiceList;
  }
}

// --- Initialize App state in UI ---
function initApp() {
  headerAgentName.textContent = state.agentName;
  apiKeyInput.value = state.apiKey;
  modelSelect.value = state.modelName;
  agentNameInput.value = state.agentName;
  userNameInput.value = state.userName;
  voiceRateInput.value = state.voiceRate;
  rateValue.textContent = state.voiceRate;
  voicePitchInput.value = state.voicePitch;
  pitchValue.textContent = state.voicePitch;
  
  // Persist session ID
  localStorage.setItem('sweetheart_session_id', state.sessionId);
  
  // Render existing chat history
  if (state.chatHistory.length > 0) {
    chatMessages.innerHTML = '';
    state.chatHistory.forEach(msg => {
      appendMessage(msg.sender === 'user' ? 'user-msg' : 'agent-msg', msg.text);
    });
  } else {
    // Welcome message if empty
    showSystemMessage(`Chào mừng ${state.userName} quay lại! Em nhớ ${state.userName} lắm đó. Hãy nhắn gì đó ngọt ngào cho em đi nha! 💕`);
  }
  
  // Update Voice Button status styling
  updateVoiceButtonUI();
}

function updateVoiceButtonUI() {
  if (state.voiceEnabled) {
    voiceToggleBtn.classList.remove('voice-disabled');
    voiceToggleBtn.classList.add('voice-active');
  } else {
    voiceToggleBtn.classList.remove('voice-active');
    voiceToggleBtn.classList.add('voice-disabled');
  }
}

// --- Helper Functions ---
function showSystemMessage(text) {
  appendMessage('system-msg', text);
}

function appendMessage(className, text) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${className}`;
  
  // Convert standard markdown bold and line breaks to basic HTML
  let formattedText = text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
    
  msgDiv.innerHTML = formattedText;
  chatMessages.appendChild(msgDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// --- Particle Effects (Heart Rain) ---
function createHeartBurst(count = 20) {
  const emojis = ['❤️', '💖', '💕', '🌸', '💘', '💝'];
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const heart = document.createElement('div');
      heart.className = 'heart-particle';
      heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      
      // Random coordinates and dynamics
      const startX = Math.random() * window.innerWidth;
      const size = 0.5 + Math.random() * 1.2;
      const drift = (Math.random() - 0.5) * 200; // Left-right movement
      const rotation = (Math.random() - 0.5) * 90; // Rotation amount
      const duration = 2 + Math.random() * 2;
      
      heart.style.left = `${startX}px`;
      heart.style.setProperty('--drift', `${drift}px`);
      heart.style.setProperty('--rot', `${rotation}deg`);
      heart.style.setProperty('--sz', size);
      heart.style.animationDuration = `${duration}s`;
      
      heartContainer.appendChild(heart);
      
      // Remove element after animation ends
      setTimeout(() => {
        heart.remove();
      }, duration * 1000);
    }, i * 50);
  }
}

// --- Web Speech API (TTS) ---
function speakText(text) {
  if (!state.voiceEnabled || !synth) return;
  
  // Cancel current speech if any
  synth.cancel();
  
  // Clean text from emojis for smoother reading (some TTS read emojis literally)
  const cleanText = text.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDC00-\uDFFF]/g, '');
  
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = state.voiceRate;
  utterance.pitch = state.voicePitch;
  
  // Find selected voice
  if (state.voiceName) {
    const selectedVoice = voices.find(v => v.name === state.voiceName);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
  } else {
    // Fallback search for a Vietnamese female voice
    const viVoice = voices.find(v => v.lang.startsWith('vi') && v.name.toLowerCase().includes('female')) || 
                    voices.find(v => v.lang.startsWith('vi'));
    if (viVoice) {
      utterance.voice = viVoice;
    }
  }
  
  synth.speak(utterance);
}

// --- Call Deployed Agent API ---
async function callAgentAPI(userMessageText) {
  // Create typing visual placeholder
  const typingDiv = document.createElement('div');
  typingDiv.className = 'message agent-msg typing-bubble';
  typingDiv.innerHTML = `
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
  `;
  chatMessages.appendChild(typingDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  
  // Update Header Status
  agentStatusText.textContent = "Đang nhắn tin...";
  const statusIndicator = document.querySelector('.status-indicator');
  statusIndicator.className = 'status-indicator typing';
  
  try {
    const endpoint = 'https://endpoint-92ad5b24-3da2-48e7-912d-6ccb1dfe6b8c.agentbase-runtime.aiplatform.vngcloud.vn/invocations';
    
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-GreenNode-AgentBase-User-Id': state.userName,
        'X-GreenNode-AgentBase-Session-Id': state.sessionId
      },
      body: JSON.stringify({
        message: userMessageText
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Lỗi không xác định");
    }
    
    const data = await response.json();
    
    if (data.status === 'error') {
      throw new Error(data.error || "Lỗi xử lý tin nhắn");
    }
    
    const agentReplyText = data.response || "Em đang bị nghẹn lời mất rồi anh yêu ơi... Lỗi hệ thống xíu ạ! 💕";
    
    // Remove typing bubble
    typingDiv.remove();
    
    // Save to history and update state
    state.chatHistory.push({ sender: 'user', text: userMessageText });
    state.chatHistory.push({ sender: 'agent', text: agentReplyText });
    localStorage.setItem('sweetheart_chat_history', JSON.stringify(state.chatHistory));
    
    // Output reply to UI
    appendMessage('agent-msg', agentReplyText);
    
    // Trigger effects
    createHeartBurst(15);
    speakText(agentReplyText);
    
  } catch (error) {
    console.error(error);
    typingDiv.remove();
    showSystemMessage(`Lỗi kết nối rồi anh yêu ơi: ${error.message}. Chồng kiểm tra lại mạng hoặc endpoint xem sao nha! 🥺`);
  } finally {
    // Reset Header Status
    agentStatusText.textContent = "Đang nhớ anh...";
    statusIndicator.className = 'status-indicator online';
  }
}

// --- Event Listeners ---

// Chat form submission
chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;
  
  chatInput.value = '';
  appendMessage('user-msg', text);
  
  // Visual click burst
  createHeartBurst(5);
  
  // Call API
  callAgentAPI(text);
});

// Voice Toggle Btn
voiceToggleBtn.addEventListener('click', () => {
  state.voiceEnabled = !state.voiceEnabled;
  localStorage.setItem('sweetheart_voice_enabled', state.voiceEnabled);
  updateVoiceButtonUI();
  
  if (state.voiceEnabled) {
    createHeartBurst(8);
    speakText("Em đã bật giọng nói rồi nè anh yêu!");
  } else {
    if (synth) synth.cancel();
  }
});

// Suggestion buttons click handler
document.querySelectorAll('.suggest-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const text = btn.getAttribute('data-text');
    chatInput.value = text;
    chatInput.focus();
    createHeartBurst(5);
  });
});

// Dialog Open
settingsBtn.addEventListener('click', () => {
  if (synth) synth.cancel();
  populateVoiceList();
  settingsDialog.showModal();
});

// Dialog Close (Click cross)
closeSettingsBtn.addEventListener('click', () => {
  settingsDialog.close();
});

// Dialog Close (Click backdrop)
settingsDialog.addEventListener('click', (e) => {
  const dialogDimensions = settingsDialog.getBoundingClientRect();
  if (
    e.clientX < dialogDimensions.left ||
    e.clientX > dialogDimensions.right ||
    e.clientY < dialogDimensions.top ||
    e.clientY > dialogDimensions.bottom
  ) {
    settingsDialog.close();
  }
});

// Save Settings
saveSettingsBtn.addEventListener('click', () => {
  state.apiKey = apiKeyInput.value.trim();
  state.modelName = modelSelect.value;
  state.agentName = agentNameInput.value.trim() || 'Bé Yêu';
  state.userName = userNameInput.value.trim() || 'Anh Yêu';
  state.voiceName = voiceSelect.value;
  state.voiceRate = parseFloat(voiceRateInput.value);
  state.voicePitch = parseFloat(voicePitchInput.value);
  
  localStorage.setItem('sweetheart_api_key', state.apiKey);
  localStorage.setItem('sweetheart_model_name', state.modelName);
  localStorage.setItem('sweetheart_agent_name', state.agentName);
  localStorage.setItem('sweetheart_user_name', state.userName);
  localStorage.setItem('sweetheart_voice_name', state.voiceName);
  localStorage.setItem('sweetheart_voice_rate', state.voiceRate);
  localStorage.setItem('sweetheart_voice_pitch', state.voicePitch);
  
  headerAgentName.textContent = state.agentName;
  
  settingsDialog.close();
  createHeartBurst(12);
  
  showSystemMessage(`Đã cập nhật cấu hình rồi anh yêu! Cảm ơn chồng yêu nha! 💕`);
});

// Range input displays
voiceRateInput.addEventListener('input', (e) => {
  rateValue.textContent = e.target.value;
});

voicePitchInput.addEventListener('input', (e) => {
  pitchValue.textContent = e.target.value;
});

// --- Initialize application on load ---
document.addEventListener('DOMContentLoaded', initApp);
