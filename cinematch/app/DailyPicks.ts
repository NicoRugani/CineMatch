import type {Movie} from "./MovieCard";
export type DailyPick = {
    day: string;
    movie: Movie;
};

export const personalizedKey = "cinematch.dailyPersonalized";
export const randomKey = "cinematch.dailyRandom";

export function readDailyPick(key: string, day: string): DailyPick | null {
    try{
        const raw = localStorage.getItem(key);
        if(!raw) return null;

        const pick = JSON.parse(raw) as DailyPick;
        if(
            pick?.day === day && 
            Number.isInteger(pick.movie?.id) && 
            typeof pick.movie.title === "string" &&
            pick.movie.title.length > 0
        ){
            return pick;
           
        }
        
    }catch{
        // a missing or unreadable saved choice can be replaced
        return null;
    }

    return null;
}