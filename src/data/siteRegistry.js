// Centralized Dynamic Category & Design Registry for WebStudio.
// Single source of truth connecting every existing category's real data module
// directly to the Homepage stats, Categories dropdown, floating previews, featured cards, and routing.
// Zero duplicated design records and zero hardcoded totals or preview image URLs.

import {
  Bed, BookOpen, Camera, CarFront, Coffee, CupSoda, Dumbbell, Gem, GraduationCap,
  HardHat, House, Laptop, Layers, Lightbulb, Settings, Shirt, ShoppingBag,
  ShoppingCart, Sofa, Sprout, UsersRound, Utensils, WandSparkles,
} from 'lucide-react'

import { cafeDesigns } from './cafeDesigns.js'
import { restaurantPortfolio } from './restaurantPortfolio.js'
import { bakeryPortfolio } from './bakeryPortfolio.js'
import { hotelPortfolio } from './hotelPortfolio.js'
import { foodDeliveryPortfolio } from './foodDeliveryPortfolio.js'
import { foodShopPortfolio } from './foodShopPortfolio.js'
import { fashionShopPortfolio } from './fashionShopPortfolio.js'
import { jewelleryPortfolio } from './jewelleryPortfolio.js'
import { electronicsPortfolio } from './electronicsPortfolio.js'
import { furniturePortfolio } from './furniturePortfolio.js'
import { realEstatePortfolio } from './realEstatePortfolio.js'
import { interiorDesignPortfolio } from './interiorDesignPortfolio.js'
import { digitalAgencyPortfolio } from './digitalAgencyPortfolio.js'
import { marbleTilesPortfolio } from './marbleTilesPortfolio.js'
import { automobilePortfolio } from './automobilePortfolio.js'
import { constructionPortfolio } from './constructionPortfolio.js'
import { serviceCompanyPortfolio } from './serviceCompanyPortfolio.js'
import { schoolCollegePortfolio } from './schoolCollegePortfolio.js'
import { coachingPortfolio } from './coachingPortfolio.js'
import { photographyPortfolio } from './photographyPortfolio.js'
import { personalPortfolioData } from './personalPortfolioData.js'
import { gymPortfolio } from './gymPortfolio.js'
import { nurseryPortfolio } from './nurseryPortfolio.js'

const buildPhotoUrl = (id, width = 760, quality = 82) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=${quality}`

// Dynamically extracts the first verified Unsplash photo ID from any design object
function extractFirstPhotoId(design) {
  if (!design) return null
  const match = JSON.stringify(design).match(/photo-[a-zA-Z0-9-]+/)
  return match ? match[0] : null
}

// Raw category definitions — add a new entry here or push a design into any category array
// and ALL homepage counts, dropdown menus, previews, and routes update automatically.
const rawCategories = [
  { id: 'cafe', name: 'Cafe', icon: Coffee, colorClass: 'orange', route: '/cafe', rawDesigns: cafeDesigns, tone: 'warm' },
  { id: 'restaurant', name: 'Restaurant', icon: Utensils, colorClass: 'coral', route: '/restaurant', rawDesigns: restaurantPortfolio, tone: 'food' },
  { id: 'bakery', name: 'Bakery', icon: CupSoda, colorClass: 'pink', route: '/bakery', rawDesigns: bakeryPortfolio, tone: 'warm' },
  { id: 'hotel', name: 'Hotel & Resort', icon: Bed, colorClass: 'blue', route: '/hotel', rawDesigns: hotelPortfolio, tone: 'hotel' },
  { id: 'food-delivery', name: 'Food Delivery', icon: ShoppingCart, colorClass: 'orange', route: '/food-delivery', rawDesigns: foodDeliveryPortfolio, tone: 'food' },
  { id: 'food-shop', name: 'Food Shop', icon: ShoppingBag, colorClass: 'coral', route: '/food-shop', rawDesigns: foodShopPortfolio, tone: 'shop' },
  { id: 'fashion-shop', name: 'Fashion Store', icon: Shirt, colorClass: 'cyan', route: '/fashion-shop', rawDesigns: fashionShopPortfolio, tone: 'fashion' },
  { id: 'jewellery-store', name: 'Jewellery Store', icon: Gem, colorClass: 'violet', route: '/jewellery-store', rawDesigns: jewelleryPortfolio, tone: 'warm' },
  { id: 'electronics-store', name: 'Electronics Store', icon: Laptop, colorClass: 'purple', route: '/electronics-store', rawDesigns: electronicsPortfolio, tone: 'hotel' },
  { id: 'furniture-store', name: 'Furniture Store', icon: Sofa, colorClass: 'purple', route: '/furniture-store', rawDesigns: furniturePortfolio, tone: 'warm' },
  { id: 'real-estate', name: 'Real Estate', icon: House, colorClass: 'blue', route: '/real-estate', rawDesigns: realEstatePortfolio, tone: 'hotel' },
  { id: 'interior-design', name: 'Interior Design', icon: Lightbulb, colorClass: 'yellow', route: '/interior-design', rawDesigns: interiorDesignPortfolio, tone: 'warm' },
  { id: 'digital-agency', name: 'Digital Agency', icon: WandSparkles, colorClass: 'pink', route: '/digital-agency', rawDesigns: digitalAgencyPortfolio, tone: 'hotel' },
  { id: 'marble-tiles', name: 'Marble & Tiles', icon: Layers, colorClass: 'yellow', route: '/marble-tiles', rawDesigns: marbleTilesPortfolio, tone: 'shop' },
  { id: 'automobile', name: 'Automobile', icon: CarFront, colorClass: 'pink', route: '/automobile', rawDesigns: automobilePortfolio, tone: 'food' },

  // Upcoming roadmap slots (automatically promoted to live once route + rawDesigns are attached)
  { id: 'construction', name: 'Construction', icon: HardHat, colorClass: 'yellow', route: '/construction', rawDesigns: constructionPortfolio, tone: 'food' },
  { id: 'service-company', name: 'Service Company', icon: Settings, colorClass: 'blue', route: '/service-company', rawDesigns: serviceCompanyPortfolio, tone: 'hotel' },
  { id: 'school-college', name: 'School & College', icon: GraduationCap, colorClass: 'green', route: '/school-college', rawDesigns: schoolCollegePortfolio, tone: 'hotel' },
  { id: 'coaching-institute', name: 'Coaching Institute', icon: BookOpen, colorClass: 'blue', route: '/coaching-institute', rawDesigns: coachingPortfolio, tone: 'hotel' },
  { id: 'photography', name: 'Photography', icon: Camera, colorClass: 'cyan', route: '/photography', rawDesigns: photographyPortfolio, tone: 'warm' },
  { id: 'personal-portfolio', name: 'Personal Portfolio', icon: UsersRound, colorClass: 'purple', route: '/personal-portfolio', rawDesigns: personalPortfolioData, tone: 'hotel' },
  { id: 'gym-fitness', name: 'Gym & Fitness', icon: Dumbbell, colorClass: 'orange', route: '/gym-fitness', rawDesigns: gymPortfolio, tone: 'food' },
  { id: 'nursery-plants', name: 'Nursery & Plant Store', icon: Sprout, colorClass: 'green', route: '/nursery-plants', rawDesigns: nurseryPortfolio, tone: 'shop' },
]

// Normalize every category and every design dynamically
export const registeredCategories = rawCategories.map(cat => {
  const designs = (cat.rawDesigns || []).map((d, idx) => {
    const photoId = extractFirstPhotoId(d)
    const slides = Array.isArray(d.pages) ? d.pages : []
    return {
      id: d.id || `${cat.id}-${idx + 1}`,
      name: d.name || d.title || `${cat.name} Concept ${idx + 1}`,
      brand: d.brand || cat.name,
      categoryId: cat.id,
      categoryName: cat.name,
      categoryRoute: cat.route,
      previewPhotoId: photoId,
      previewImage: photoId ? buildPhotoUrl(photoId, 760, 82) : '',
      pageCount: slides.length,
      slides,
      tone: cat.tone || 'warm',
      icon: cat.icon,
    }
  })

  return {
    id: cat.id,
    name: cat.name,
    icon: cat.icon,
    colorClass: cat.colorClass,
    route: cat.route,
    tone: cat.tone || 'warm',
    isLive: Boolean(cat.route && designs.length > 0),
    designCount: designs.length,
    totalPages: designs.reduce((sum, d) => sum + d.pageCount, 0),
    thumbnail: designs[0]?.previewImage || '',
    designs,
  }
})

export const liveCategories = registeredCategories.filter(cat => cat.isLive)

export const allDesigns = liveCategories.flatMap(cat => cat.designs)

// Dynamic site-wide statistics (zero hardcoded counts)
export const siteStats = {
  totalCategories: registeredCategories.length,
  liveCategories: liveCategories.length,
  comingSoonCategories: registeredCategories.length - liveCategories.length,
  totalDesigns: allDesigns.length,
  totalPages: allDesigns.reduce((sum, d) => sum + d.pageCount, 0),
}

// Build slides of 5 floating hero preview cards automatically from live categories
// so every dot switches across different live categories with zero hardcoded entries.
export function getHeroPreviewSets() {
  const slots = ['preview-food', 'preview-gym', 'preview-fashion', 'preview-hotel', 'preview-mini']
  const sets = []
  const chunkSize = 5
  const totalSets = Math.max(1, Math.ceil(liveCategories.length / chunkSize))
  for (let s = 0; s < totalSets; s++) {
    const picked = liveCategories.slice(s * chunkSize, s * chunkSize + chunkSize)
    while (picked.length < chunkSize && liveCategories.length > 0) {
      picked.push(liveCategories[picked.length % liveCategories.length])
    }
    sets.push(picked.map((cat, idx) => {
      const lead = cat.designs[0]
      return {
        cls: slots[idx],
        label: lead?.name || cat.name,
        brand: lead?.brand || cat.name,
        categoryName: cat.name,
        route: cat.route,
        img: lead?.previewPhotoId ? buildPhotoUrl(lead.previewPhotoId, 700, 82) : '',
      }
    }))
  }
  return sets
}

// Automatically pick 5 distinct featured designs spanning live categories
export function getFeaturedShowcaseCards() {
  const preferredOrder = ['cafe', 'restaurant', 'fashion-shop', 'hotel', 'automobile']
  const ordered = [
    ...preferredOrder.map(id => liveCategories.find(c => c.id === id)).filter(Boolean),
    ...liveCategories.filter(c => !preferredOrder.includes(c.id)),
  ].slice(0, 5)

  return ordered.map(cat => {
    const lead = cat.designs[0]
    return {
      id: lead?.id || cat.id,
      title: lead?.name || cat.name,
      category: cat.name,
      brand: lead?.brand || cat.name,
      icon: cat.icon,
      route: cat.route,
      pageCount: lead?.pageCount || 0,
      designCount: cat.designCount,
      img: lead?.previewPhotoId ? buildPhotoUrl(lead.previewPhotoId, 760, 82) : '',
      tone: cat.tone || 'warm',
    }
  })
}
