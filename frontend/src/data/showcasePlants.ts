export interface ShowcasePlantConfig {
  id: string
  indexLabel: string
  productId: number
  name: string
  scientificName: string
  origin: string
  price: number
  description: string
  modelUrl: string
  fallbackImage: string
  specs: {
    light: string
    watering: string
    maintenance: string
    height: string
  }
  camera: {
    position: [number, number, number]
    target: [number, number, number]
    fov: number
  }
  lighting: {
    bgColor: string
    keyColor: string
    keyIntensity: number
    rimColor: string
    rimIntensity: number
    ambientIntensity: number
  }
  modelScale: number
  modelOffsetY: number
  initialRotationY: number
}

export const SHOWCASE_PLANTS: ShowcasePlantConfig[] = [
  {
    id: 'monstera-deliciosa',
    indexLabel: '01',
    productId: 1,
    name: 'Monstera Deliciosa',
    scientificName: 'Monstera deliciosa',
    origin: 'Southern Mexico & Panama',
    price: 189,
    description:
      'Iconic fenestrated foliage sculpted by tropical canopies. Its broad, perforated leaves bring architectural drama and quiet jungle poise to contemporary interiors.',
    modelUrl: '/models/monstera-deliciosa.glb',
    fallbackImage:
      'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1200&q=85',
    specs: {
      light: 'Bright, indirect light',
      watering: 'Every 7–10 days',
      maintenance: 'Low to Moderate',
      height: '75 – 110 cm',
    },
    camera: {
      position: [0.6, 0.55, 4.3],
      target: [0, 0.1, 0],
      fov: 38,
    },
    lighting: {
      bgColor: '#dcecd4',
      keyColor: '#ffffff',
      keyIntensity: 1.85,
      rimColor: '#e8f5e4',
      rimIntensity: 0.75,
      ambientIntensity: 0.45,
    },
    modelScale: 1.15,
    modelOffsetY: -0.15,
    initialRotationY: 0.25,
  },
  {
    id: 'snake-plant',
    indexLabel: '02',
    productId: 7,
    name: 'Snake Plant',
    scientificName: 'Dracaena trifasciata',
    origin: 'Tropical West Africa',
    price: 129,
    description:
      'Upright sword-like blades edged in warm chartreuse. Revered for its minimalist silhouette and nocturnal oxygen release, thriving effortlessly even in low light.',
    modelUrl: '/models/snake-plant.glb',
    fallbackImage:
      'https://images.unsplash.com/photo-1593482892290-f54927ae1bb6?auto=format&fit=crop&w=1200&q=85',
    specs: {
      light: 'Low to bright indirect',
      watering: 'Every 14–21 days',
      maintenance: 'Effortless',
      height: '65 – 90 cm',
    },
    camera: {
      position: [-1.15, 0.72, 3.85],
      target: [0, 0.05, 0],
      fov: 36,
    },
    lighting: {
      bgColor: '#e3ecd1',
      keyColor: '#ffffff',
      keyIntensity: 1.8,
      rimColor: '#eef5e2',
      rimIntensity: 0.7,
      ambientIntensity: 0.45,
    },
    modelScale: 1.25,
    modelOffsetY: -0.15,
    initialRotationY: -0.4,
  },
  {
    id: 'fiddle-leaf-fig',
    indexLabel: '03',
    productId: 8,
    name: 'Fiddle Leaf Fig',
    scientificName: 'Ficus lyrata',
    origin: 'Western Africa',
    price: 269,
    description:
      'A living sculpture of deeply veined, violin-shaped leaves crowning a slender woody trunk. Designed to anchor sunlit corners with gallery-grade presence.',
    modelUrl: '/models/fiddle-leaf-fig.glb',
    fallbackImage:
      'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=1200&q=85',
    specs: {
      light: 'Bright, filtered light',
      watering: 'Every 7–10 days',
      maintenance: 'Moderate',
      height: '120 – 150 cm',
    },
    camera: {
      position: [1.35, 0.45, 4.6],
      target: [0, 0.15, 0],
      fov: 40,
    },
    lighting: {
      bgColor: '#d7e8d3',
      keyColor: '#ffffff',
      keyIntensity: 1.9,
      rimColor: '#e6f2e4',
      rimIntensity: 0.75,
      ambientIntensity: 0.44,
    },
    modelScale: 1.08,
    modelOffsetY: -0.15,
    initialRotationY: 0.55,
  },
  {
    id: 'areca-palm',
    indexLabel: '04',
    productId: 9,
    name: 'Areca Palm',
    scientificName: 'Dypsis lutescens',
    origin: 'Madagascar',
    price: 219,
    description:
      'Feathery, arching pinnate fronds rising from clustered golden canes. Softens architectural lines with gentle movement and natural botanical humidity.',
    modelUrl: '/models/areca-palm.glb',
    fallbackImage:
      'https://images.unsplash.com/photo-1598880940080-ff9a29891b85?auto=format&fit=crop&w=1200&q=85',
    specs: {
      light: 'Bright, indirect light',
      watering: 'Every 5–7 days',
      maintenance: 'Low to Moderate',
      height: '110 – 145 cm',
    },
    camera: {
      position: [-0.75, 0.95, 4.75],
      target: [0, 0.1, 0],
      fov: 42,
    },
    lighting: {
      bgColor: '#dff0d8',
      keyColor: '#ffffff',
      keyIntensity: 1.85,
      rimColor: '#eaf6e6',
      rimIntensity: 0.75,
      ambientIntensity: 0.46,
    },
    modelScale: 1.1,
    modelOffsetY: -0.1,
    initialRotationY: -0.2,
  },
]
