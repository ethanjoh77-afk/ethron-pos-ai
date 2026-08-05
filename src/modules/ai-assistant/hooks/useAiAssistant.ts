import { useState } from 'react'
import i18n from '@/i18n'
import { aiAssistantService, type ChatMessage } from '../api/aiAssistantService'

export interface DisplayMessage extends ChatMessage {
  id: string
  isError?: boolean
}

export function useAiAssistant() {
  const [messages, setMessages] = useState<DisplayMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)

  async function sendMessage(text: string) {
    const userMessage: DisplayMessage = { id: crypto.randomUUID(), role: 'user', content: text }
    setMessages((prev) => [...prev, userMessage])
    setIsLoading(true)

    try {
      const history = messages.map((m) => ({ role: m.role, content: m.content }))
      const reply = await aiAssistantService.ask(text, history)
      setMessages((prev) => [...prev, { id: crypto.randomUUID(), role: 'assistant', content: reply }])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: err instanceof Error ? err.message : i18n.t('aiAssistant.genericError'),
          isError: true,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return { messages, isLoading, sendMessage }
}