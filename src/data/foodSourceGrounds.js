/** data/foodSourceGrounds.js: the ground each food source of the food record is grown, grazed, fished or hunted on (`generators/foodLand.js`). A leaf, so that the marks' reader may ask it. */
export const FOOD_SOURCE_GROUND = Object.freeze({
  grain: Object.freeze(['grain_fields', 'fertile_floodplain']),
  livestock: Object.freeze(['grazing_land', 'alpine_pasture']),
  fish: Object.freeze(['fishing_grounds', 'river_fish']),
  mill: Object.freeze(['river_mills']),
  game: Object.freeze(['hunting_grounds']),
});
