import { supabase } from '@/lib/supabase'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export const aiAssistantService = {
  async ask(message: string, history: ChatMessage[]): Promise<string> {
    const { data, error } = await supabase.functions.invoke('ai-assistant', {
      body: { message, history },
    })

    if (error) throw error
    if (data?.error) throw new Error(data.error)
    return data.reply as string
  },
}