export const generateTextSuggestions = async (req, res, next) => {
  try {
    const { topic = 'Summer Sale', category = 'marketing', tone = 'energetic' } = req.body;

    const templatesByTopic = {
      marketing: [
        { headline: `BIG ${topic.toUpperCase()} IS HERE`, subtext: 'Save up to 50% on all premium items this week only.', cta: 'SHOP NOW' },
        { headline: 'UNLEASH YOUR STYLE', subtext: 'Exclusive curated collections crafted just for you.', cta: 'EXPLORE COLLECTION' },
        { headline: 'LIMITED TIME OFFER', subtext: 'Don’t miss out. Upgrade your experience today.', cta: 'CLAIM DISCOUNT' },
      ],
      social: [
        { headline: `✨ ${topic}`, subtext: 'Drop a comment below with your thoughts! 👇', cta: 'SWIPE FOR MORE' },
        { headline: 'TOP 5 TIPS FOR SUCCESS', subtext: 'Bookmark this post so you don’t forget these essentials.', cta: 'SAVE THIS POST' },
        { headline: 'BEHIND THE SCENES', subtext: 'A sneak peek into how we design magic every day.', cta: 'LINK IN BIO' },
      ],
      event: [
        { headline: `${topic.toUpperCase()} 2026`, subtext: 'Join industry pioneers for an unforgettable conference.', cta: 'GET YOUR TICKETS' },
        { headline: 'YOU ARE INVITED', subtext: 'Celebrate an evening of creativity, music & food.', cta: 'RSVP NOW' },
        { headline: 'LIVE WEBINAR', subtext: 'Master digital design and typography in 60 minutes.', cta: 'REGISTER FREE' },
      ],
    };

    const suggestions = templatesByTopic[category] || templatesByTopic.marketing;

    res.status(200).json({
      success: true,
      topic,
      category,
      suggestions,
    });
  } catch (err) {
    next(err);
  }
};

export const getResizePresets = (req, res) => {
  const presets = [
    { id: 'instagram-post', name: 'Instagram Post (Square)', width: 1080, height: 1080, icon: 'Instagram', ratio: '1:1' },
    { id: 'instagram-story', name: 'Instagram Story / Reel', width: 1080, height: 1920, icon: 'Smartphone', ratio: '9:16' },
    { id: 'youtube-thumbnail', name: 'YouTube Thumbnail', width: 1280, height: 720, icon: 'Youtube', ratio: '16:9' },
    { id: 'facebook-post', name: 'Facebook Post', width: 1200, height: 630, icon: 'Facebook', ratio: '1.91:1' },
    { id: 'twitter-header', name: 'Twitter / X Banner', width: 1500, height: 500, icon: 'Twitter', ratio: '3:1' },
    { id: 'linkedin-banner', name: 'LinkedIn Banner', width: 1584, height: 396, icon: 'Linkedin', ratio: '4:1' },
    { id: 'presentation', name: 'Presentation (16:9)', width: 1920, height: 1080, icon: 'Presentation', ratio: '16:9' },
    { id: 'poster', name: 'Poster (A4)', width: 1240, height: 1754, icon: 'FileText', ratio: '1:1.41' },
    { id: 'flyer', name: 'Flyer', width: 1275, height: 1650, icon: 'File', ratio: '1:1.29' },
    { id: 'business-card', name: 'Business Card', width: 1050, height: 600, icon: 'CreditCard', ratio: '1.75:1' },
  ];

  res.status(200).json({
    success: true,
    presets,
  });
};
