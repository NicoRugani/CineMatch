import type { Movie } from "./MovieCard";

export const inception: Movie = {
  id: 27205,
  title: "Inception",
  release_date: "2010-07-15",
  overview:
    "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible: 'inception', the implantation of another person's idea into a target's subconscious.",
  poster_path: null,
};

export const jackReacher: Movie = {
  id: 343611,
  title: "Jack Reacher: Never Go Back",
  release_date: "2016-10-19",
  overview:
    "Jack Reacher, a former military police officer, is called upon to investigate a murder that occurred in a small town.",
  poster_path: "/cOg3UT2NYWHZxp41vpxAnVCOC4M.jpg",
};

export const darkKnight: Movie = {
  id: 12345,
  title: "The Dark Knight",
  release_date: "2008-07-18",
  overview:
    "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
  poster_path: "/qJ2tW6WMUDvZuZwK7WcI3a654V9.jpg",
};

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

const moonlight: Movie = {
  id: 376867,
  title: "Moonlight",
  release_date: "2016-10-21",
  poster_path: null,
  overview: "Three chapters follow Chiron as he grows up in Miami.",
};

// Fixed examples let us build the featured layout before daily selection is live.
export const sampleDailyPicks = {
  personalized: arrival,
  random: toyStory,
};

// Preserve the order supplied by the recommendation source.
export const discoverMovies: Movie[] = [moonlight, inception, jackReacher, darkKnight];

export const sampleCatalog: Movie[] = [
  inception, jackReacher, darkKnight, arrival, toyStory, moonlight
];
