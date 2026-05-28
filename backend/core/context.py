from collections import deque

class ConversationContextManager:
    """
    Manages a rolling temporal conversation window of up to 10 utterances
    to resolve conversational context and ambiguous signs.
    """
    def __init__(self, max_utterances: int = 10):
        self.history = deque(maxlen=max_utterances)
        
    def add_utterance(self, text: str):
        if text and text.strip():
            self.history.append(text.strip())
            
    def get_context_prompt(self) -> str:
        if not self.history:
            return "No prior context."
        return "\n".join([f"{i+1}. {u}" for i, u in enumerate(self.history)])
        
    def clear(self):
        self.history.clear()
