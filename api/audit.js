export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { brandName, productName, productPrice, targetAudience, currentHeadline, currentAd, sellingPoints, problems, platform } = req.body;

  const prompt = `You are a world-class Brand Audit Specialist and Direct Response Copywriter specializing in Pakistani ecommerce (COD market).

BRAND DETAILS:
- Brand Name: ${brandName}
- Product Name: ${productName}
- Price: Rs. ${productPrice}
- Target Audience: ${targetAudience}
- Platform: ${platform}
- Current Headline: ${currentHeadline || 'Not provided'}
- Current Ad Copy: ${currentAd || 'Not provided'}
- Selling Points: ${sellingPoints || 'Not provided'}
- Known Problems: ${problems || 'Not provided'}

Respond ONLY in valid JSON. No markdown, no backticks, nothing outside JSON.

{"overallScore":"X/10","overallVerdict":"One line verdict","mistakes":[{"title":"Mistake title","detail":"Specific explanation","fix":"Exact fix with copy"}],"psychology":[{"trigger":"Trigger name","mistake":"What brand does wrong","fix":"How to fix with example copy"}],"positioning":{"current":"Current weak positioning","better":"Better positioning","why":"Why this works"},"hooks":[{"type":"Hook type","line":"Actual hook in Roman Urdu/English","why":"Why it works"}],"adScript":{"hook":"0-3 sec text","problem":"3-8 sec text","solution":"8-15 sec text","proof":"15-20 sec text","cta":"20-28 sec text"},"offerFix":"How to restructure offer","priorityFixes":[{"title":"Fix title","impact":"Expected impact"}],"growthMoves":[{"title":"Growth move","impact":"Expected impact"}],"boldMove":"The one big strategic shift","scores":{"copy":"X/10","psychology":"X/10","offer":"X/10","trust":"X/10","positioning":"X/10"}}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const rawText = data.content.map(i => i.text || '').join('');
    const clean = rawText.replace(/```json|```/g, '').trim();
    const audit = JSON.parse(clean);
    res.status(200).json(audit);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
