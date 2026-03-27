export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  createdAt: any;
}

export interface Transformation {
  id?: string;
  userId: string;
  type: 'image' | 'video';
  originalUrl: string;
  transformedUrl: string;
  style: string;
  styleDescription?: string;
  config: any;
  timestamp: any;
}

export type ToonStyle = {
  id: string;
  name: string;
  description: string;
  previewUrl: string;
  prompt: string;
};

export const TOON_STYLES: ToonStyle[] = [
  {
    id: 'classic-toon',
    name: 'Classic Toon',
    description: 'Balanced cartoon look with smooth colors and clean outlines.',
    previewUrl: 'https://picsum.photos/seed/toon/400/400',
    prompt: 'Transform this image into a classic cartoon style.'
  },
  {
    id: 'bold-comic',
    name: 'Bold Comic',
    description: 'High-contrast comic book style with thick black outlines and vibrant colors.',
    previewUrl: 'https://picsum.photos/seed/comic/400/400',
    prompt: 'Transform this image into a bold comic book style.'
  },
  {
    id: 'pencil-sketch',
    name: 'Pencil Sketch',
    description: 'Artistic black and white pencil drawing with fine edge details.',
    previewUrl: 'https://picsum.photos/seed/sketch/400/400',
    prompt: 'Transform this image into a pencil sketch.'
  },
  {
    id: 'soft-pastel',
    name: 'Soft Pastel',
    description: 'Dreamy, smooth look with muted colors and no outlines.',
    previewUrl: 'https://picsum.photos/seed/pastel/400/400',
    prompt: 'Transform this image into a soft pastel style.'
  },
  {
    id: 'neon-pop',
    name: 'Neon Pop',
    description: 'Electric, high-saturation style with glowing edges and futuristic vibes.',
    previewUrl: 'https://picsum.photos/seed/neon/400/400',
    prompt: 'Transform this image into a neon pop style.'
  },
  {
    id: 'retro-8bit',
    name: 'Retro 8-Bit',
    description: 'Pixelated video game aesthetic with a limited color palette.',
    previewUrl: 'https://picsum.photos/seed/pixel/400/400',
    prompt: 'Transform this image into a retro 8-bit pixel art style.'
  },
  {
    id: 'ink-wash',
    name: 'Ink Wash',
    description: 'Traditional East Asian ink painting style with fluid brushstrokes.',
    previewUrl: 'https://picsum.photos/seed/ink/400/400',
    prompt: 'Transform this image into an ink wash painting style.'
  },
  {
    id: 'pop-art',
    name: 'Pop Art',
    description: 'Vibrant, stylized look inspired by Andy Warhol and Roy Lichtenstein.',
    previewUrl: 'https://picsum.photos/seed/popart/400/400',
    prompt: 'Transform this image into a pop art style.'
  },
  {
    id: 'vaporwave',
    name: 'Vaporwave',
    description: '80s aesthetic with pink, teal, and purple gradients and glitchy vibes.',
    previewUrl: 'https://picsum.photos/seed/vapor/400/400',
    prompt: 'Transform this image into a vaporwave aesthetic.'
  },
  {
    id: 'charcoal',
    name: 'Charcoal',
    description: 'Rough, textured black and white drawing with deep shadows.',
    previewUrl: 'https://picsum.photos/seed/charcoal/400/400',
    prompt: 'Transform this image into a charcoal drawing.'
  }
];
