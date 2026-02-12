export interface AnalysisResult {
  title: string
  summary: string
  answer: string
  timestamp?: string
}

export async function analyzeImage(
  base64Image: string, 
  userQuestion: string
): Promise<AnalysisResult> {
  // Get API key and provider from storage
  const { apiKey, provider } = await chrome.storage.local.get(['apiKey', 'provider'])
  
  if (!apiKey) {
    throw new Error('API Key is missing. Please configure it in Settings.')
  }

  const selectedProvider = (provider as string) || 'openai'
  const key = apiKey as string

  if (selectedProvider === 'gemini') {
    return analyzeWithGemini(key, base64Image, userQuestion)
  } else {
    return analyzeWithOpenAI(key, base64Image, userQuestion)
  }
}

async function analyzeWithOpenAI(apiKey: string, base64Image: string, userQuestion: string): Promise<AnalysisResult> {
  const prompt = `
    Analyze the attached full-page screenshot of a webpage.
    1. Extract the main article title.
    2. Summarize the key points concisel (3-5 bullets).
    3. Answer the user's specific question based on the content: "${userQuestion}"
    
    Return the result in strictly valid JSON format with keys: "title", "summary", "answer".
    Do not include markdown code blocks (e.g. \`\`\`json). Just the raw JSON object.
  `

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: "gpt-4o",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { 
              type: "image_url", 
              image_url: {
                url: base64Image,
                detail: "high"
              }
            }
          ]
        }
      ],
      max_tokens: 1000,
      response_format: { type: "json_object" }
    })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error?.message || 'OpenAI API failed')
  }

  const data = await response.json()
  try {
    const content = data.choices[0].message.content
    return JSON.parse(content)
  } catch (e) {
    console.error('Failed to parse JSON:', data)
    throw new Error('Failed to parse analysis result')
  }
}

async function analyzeWithGemini(apiKey: string, base64Image: string, userQuestion: string): Promise<AnalysisResult> {
  const prompt = `
    Analyze this image.
    1. Extract the main title.
    2. Summarize key points.
    3. Answer this question: "${userQuestion}"
    Return JSON: { "title": "...", "summary": "...", "answer": "..." }
  `
  
  // Clean base64 header if present for Gemini
  const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '')

  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: "image/jpeg", data: base64Data } }
        ]
      }],
      generationConfig: {
        response_mime_type: "application/json"
      }
    })
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.error?.message || 'Gemini API failed')
  }

  const data = await response.json()
  try {
    const text = data.candidates[0].content.parts[0].text
    return JSON.parse(text)
  } catch (e) {
    console.error('Failed to parse Gemini JSON:', data)
    throw new Error('Failed to parse Gemini result')
  }
}