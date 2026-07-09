import {
  Smartphone, Camera, Car, Bike, Sofa, Trophy, Wrench, BookOpen,
  Shirt, Music, Home, Baby, Gamepad2, PartyPopper, Plane,
  Tent, Package, LayoutGrid,
} from "lucide-react";

/**
 * Static visual-only metadata for categories, keyed by slug.
 *
 * IMPORTANT: This file does NOT contain category names, ids, descriptions,
 * or item counts — those come live from the backend via
 * listingService.getCategories(). This map exists purely to give each
 * real category a local icon, since the backend's `icon` field is an
 * emoji string, not a usable UI asset.
 *
 * Slugs below match EXACTLY the 17 categories seeded in
 * V4__create_listing_tables.sql.
 *
 * Icon-only by design: every category renders as a Lucide icon inside a
 * colored badge (see CategoryCard.jsx) rather than mixing real photos
 * with icon fallbacks, which previously made the category row look
 * visually inconsistent depending on which slugs had an image asset.
 */
export const CATEGORY_VISUALS = {
  "electronics":        { icon: Smartphone   },
  "camera-lenses":      { icon: Camera       },
  "vehicles":           { icon: Car          },
  "bikes-cycles":       { icon: Bike         },
  "furniture":           { icon: Sofa         },
  "sports-fitness":     { icon: Trophy       },
  "tools-equipment":    { icon: Wrench       },
  "books-study":        { icon: BookOpen     },
  "clothing-fashion":   { icon: Shirt        },
  "music-instruments":  { icon: Music        },
  "home-appliances":    { icon: Home         },
  "kids-baby":          { icon: Baby         },
  "gaming":             { icon: Gamepad2     },
  "party-events":       { icon: PartyPopper  },
  "drones":             { icon: Plane        },
  "outdoor-camping":    { icon: Tent         },
  "other":              { icon: Package      },
};

/**
 * Fallback for any slug not in the map above (shouldn't happen given the
 * 17 are fixed, but keeps the UI safe against future additions).
 */
export const DEFAULT_CATEGORY_VISUAL = {
  icon: LayoutGrid,
};

/**
 * Safe lookup helper — always use this instead of indexing
 * CATEGORY_VISUALS[slug] directly.
 */
export const getCategoryVisual = (slug) => CATEGORY_VISUALS[slug] || DEFAULT_CATEGORY_VISUAL;

/**
 * Slugs that require the vehicle/bike checkout flow: Driving License
 * fields + license image upload in Renter Details, mandatory host
 * verification before confirmation (regardless of listing.requireVerification),
 * and — when the listing also has enableDelivery on — the Delivery Method
 * step (Self Pickup vs Home Delivery).
 *
 * Every other category skips license fields entirely and is Self Pickup
 * only, since the host verifies the renter in person at handover.
 *
 * Single source of truth — checkout components must call
 * isVehicleCategory(slug) rather than re-checking category slugs inline,
 * so this list only ever needs to be updated in one place.
 */
const VEHICLE_CATEGORY_SLUGS = ["vehicles", "bikes-cycles"];

export const isVehicleCategory = (slug) => VEHICLE_CATEGORY_SLUGS.includes(slug);