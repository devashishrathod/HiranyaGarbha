/*
 * Average baby size by completed week of pregnancy.
 *
 * Population averages, the figures most pregnancy apps publish. They are a
 * picture for the mother, not a measurement of her baby: an ultrasound is the
 * only thing that says how big her baby actually is.
 *
 * ⚠️ Length is crown to rump up to week 19 and crown to heel from week 20,
 * which is why it jumps from 15.3 cm to 25.6 cm between those two weeks.
 *
 * Before week 4 there is nothing to measure, so the tracker shows no baby.
 */
const BABY_SIZES = Object.freeze({
  4: { lengthCm: 0.1, weightGrams: 0, sizeComparison: "poppy seed" },
  5: { lengthCm: 0.13, weightGrams: 0, sizeComparison: "sesame seed" },
  6: { lengthCm: 0.6, weightGrams: 0, sizeComparison: "lentil" },
  7: { lengthCm: 1.3, weightGrams: 0, sizeComparison: "blueberry" },
  8: { lengthCm: 1.6, weightGrams: 1, sizeComparison: "kidney bean" },
  9: { lengthCm: 2.3, weightGrams: 2, sizeComparison: "grape" },
  10: { lengthCm: 3.1, weightGrams: 4, sizeComparison: "strawberry" },
  11: { lengthCm: 4.1, weightGrams: 7, sizeComparison: "fig" },
  12: { lengthCm: 5.4, weightGrams: 14, sizeComparison: "lime" },
  13: { lengthCm: 7.4, weightGrams: 23, sizeComparison: "lemon" },
  14: { lengthCm: 8.7, weightGrams: 43, sizeComparison: "orange" },
  15: { lengthCm: 10.1, weightGrams: 70, sizeComparison: "apple" },
  16: { lengthCm: 11.6, weightGrams: 100, sizeComparison: "pear" },
  17: { lengthCm: 13, weightGrams: 140, sizeComparison: "pomegranate" },
  18: { lengthCm: 14.2, weightGrams: 190, sizeComparison: "sweet potato" },
  19: { lengthCm: 15.3, weightGrams: 240, sizeComparison: "mango" },
  20: { lengthCm: 25.6, weightGrams: 300, sizeComparison: "banana" },
  21: { lengthCm: 26.7, weightGrams: 360, sizeComparison: "carrot" },
  22: { lengthCm: 27.8, weightGrams: 430, sizeComparison: "papaya" },
  23: { lengthCm: 28.9, weightGrams: 501, sizeComparison: "grapefruit" },
  24: { lengthCm: 30, weightGrams: 600, sizeComparison: "ear of corn" },
  25: { lengthCm: 34.6, weightGrams: 660, sizeComparison: "cauliflower" },
  26: { lengthCm: 35.6, weightGrams: 760, sizeComparison: "head of lettuce" },
  27: { lengthCm: 36.6, weightGrams: 875, sizeComparison: "cabbage" },
  28: { lengthCm: 37.6, weightGrams: 1005, sizeComparison: "eggplant" },
  29: { lengthCm: 38.6, weightGrams: 1153, sizeComparison: "butternut squash" },
  30: { lengthCm: 39.9, weightGrams: 1319, sizeComparison: "large cabbage" },
  31: { lengthCm: 41.1, weightGrams: 1502, sizeComparison: "coconut" },
  32: { lengthCm: 42.4, weightGrams: 1702, sizeComparison: "squash" },
  33: { lengthCm: 43.7, weightGrams: 1918, sizeComparison: "pineapple" },
  34: { lengthCm: 45, weightGrams: 2146, sizeComparison: "cantaloupe" },
  35: { lengthCm: 46.2, weightGrams: 2383, sizeComparison: "honeydew melon" },
  36: { lengthCm: 47.4, weightGrams: 2622, sizeComparison: "large papaya" },
  37: { lengthCm: 48.6, weightGrams: 2859, sizeComparison: "winter melon" },
  38: { lengthCm: 49.8, weightGrams: 3083, sizeComparison: "pumpkin" },
  39: { lengthCm: 50.7, weightGrams: 3288, sizeComparison: "small watermelon" },
  40: { lengthCm: 51.2, weightGrams: 3462, sizeComparison: "watermelon" },
  41: { lengthCm: 51.5, weightGrams: 3597, sizeComparison: "watermelon" },
  42: { lengthCm: 51.7, weightGrams: 3685, sizeComparison: "jackfruit" },
});

const FIRST_MEASURABLE_WEEK = 4;
const LAST_TABLE_WEEK = 42;

module.exports = { BABY_SIZES, FIRST_MEASURABLE_WEEK, LAST_TABLE_WEEK };
