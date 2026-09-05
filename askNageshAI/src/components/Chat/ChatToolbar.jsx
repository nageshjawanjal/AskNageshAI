function ChatToolbar({
    provider,
    loading,
    onProviderChange,
    getProviderName,
  }) {
    return (
      <div className="chat-toolbar">
        <div className="provider-selector">
          <label htmlFor="provider">
            AI Model
          </label>
  
          <select
            id="provider"
            value={provider}
            onChange={onProviderChange}
            disabled={loading}
          >
            <option value="openai">
              GPT
            </option>
  
            <option value="gemini">
              Gemini
            </option>
  
            <option value="xai">
              xAI Grok
            </option>
          </select>
        </div>
  
        <div className="provider-status">
          Using {getProviderName()}
        </div>
      </div>
    );
  }
  
  export default ChatToolbar;