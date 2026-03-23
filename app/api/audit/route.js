import { NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';

export async function POST(req) {
  try {
    const { url, plan } = await req.json();
    
    // Fetch the target website's HTML
    const response = await axios.get(url);
    const html = response.data;
    const $ = cheerio.load(html);

    // Basic Audit (Available to Free & Growth)
    const title = $('title').text();
    const description = $('meta[name="description"]').attr('content') || 'Missing';
    const h1Count = $('h1').length;
    
    let auditResults = {
      title: { value: title, status: title.length > 10 && title.length < 60 ? 'Good' : 'Needs Fix' },
      description: { value: description, status: description !== 'Missing' ? 'Good' : 'Critical' },
      h1: { value: `${h1Count} tag(s) found`, status: h1Count === 1 ? 'Good' : 'Needs Fix' }
    };

    // Advanced Audit (Growth Plan Only)
    if (plan === 'growth') {
      const images = $('img');
      let missingAlt = 0;
      images.each((i, img) => {
        if (!$(img).attr('alt')) missingAlt++;
      });

      auditResults.images = { 
        value: `${missingAlt} images missing ALT tags`, 
        status: missingAlt === 0 ? 'Good' : 'Warning',
        action: "Add descriptive ALT tags to images to improve accessibility and image search ranking."
      };
      // You would integrate Google PageSpeed API here for performance metrics
    }

    return NextResponse.json({ success: true, data: auditResults });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Could not analyze URL. Check if it is valid.' }, { status: 500 });
  }
}