import type { Movie } from "./MovieCard";



// These movies start outside the sample visitor's collection.
const arrival: Movie = {
  id: 329865,
  title: "Arrival",
  release_date: "2016-11-11",
  poster_path: null,
  overview: "A linguist works to understand the visitors who have arrived on Earth.",
};

const toyStory: Movie = {
  id: 862,
  title: "Toy Story",
  release_date: "1995-11-22",
  poster_path: null,
  overview: "Two rival toys have to work together to get home.",
};



// Fixed examples let us build the featured layout before daily selection is live.
export const sampleDailyPicks = {
  personalized: arrival,
  random: toyStory,
};


