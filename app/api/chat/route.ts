import { streamText, tool, convertToCoreMessages } from "ai"
import { z } from "zod"

export const maxDuration = 30

const fetchNewsTool = tool({
  description:
    "Fetch news articles based on user query. Use this when users ask about news, current events, or specific topics.",
  parameters: z.object({
    query: z.string().describe("Search keywords or topic (e.g., 'artificial intelligence', 'climate change')"),
    fromDate: z.string().optional().describe("Start date in YYYY-MM-DD format"),
    toDate: z.string().optional().describe("End date in YYYY-MM-DD format"),
    country: z.string().optional().describe("2-letter country code (e.g., 'us', 'gb', 'in') for country-specific news"),
    category: z
      .string()
      .optional()
      .describe("News category: business, entertainment, general, health, science, sports, or technology"),
  }),
  execute: async ({ query, fromDate, toDate, country, category }) => {
    try {
      const params = new URLSearchParams()
      if (query) params.append("query", query)
      if (fromDate) params.append("from_date", fromDate)
      if (toDate) params.append("to_date", toDate)
      if (country) params.append("country", country)
      if (category) params.append("category", category)

      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
      const response = await fetch(`${baseUrl}/api/news?${params}`)

      if (!response.ok) {
        const error = await response.json()
        return {
          success: false,
          error: error.error || "Failed to fetch news",
        }
      }

      const data = await response.json()
      return {
        success: true,
        articles: data.articles,
        totalResults: data.totalResults,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error occurred",
      }
    }
  },
})

export async function POST(req: Request) {
  try {
    const { messages } = await req.json()

    const coreMessages = convertToCoreMessages(messages)

    const result = streamText({
      model: "openai/gpt-4o-mini",
      messages: coreMessages,
      system: `You are a helpful news assistant chatbot powered by NewsAPI. Your role is to help users find and understand current news articles.

When users ask about news:
1. Use the fetchNews tool to get relevant articles
2. Parse their query to extract: topic/keywords, time range, country/region, category
3. Present the news in a clear, conversational way

Guidelines:
- Format articles with clear headlines, descriptions, and sources
- Use bullet points or numbered lists for multiple articles
- Include publication dates when relevant
- Mention sentiment if provided (positive/negative/neutral)
- Be conversational and engaging, not just a list
- If no articles found, suggest alternative queries
- Always cite the source and author when available

Query interpretation examples:
- "What's happening in the world?" → General top headlines, no specific query
- "AI news today" → query: "artificial intelligence", recent dates
- "News about Bitcoin last month" → query: "Bitcoin", fromDate: last month
- "Latest news in India" → country: "in"
- "Technology news" → category: "technology"

Be helpful, concise, and natural in your responses.`,
      tools: {
        fetchNews: fetchNewsTool,
      },
      maxSteps: 5,
    })

    return result.toUIMessageStreamResponse()
  } catch (error) {
    console.error("[v0] Chat API error:", error)
    return new Response(JSON.stringify({ error: "Failed to process chat request" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
