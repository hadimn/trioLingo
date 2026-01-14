
export interface HomeLatestCourse{
    course_id:number;
    title:string;
    description:string;
    level:'beginner' | 'intermediate' | 'advanced';
    topics:string[];
    image_url:string | null;
    language:string;
    enrollments_count:number;
    total_lessons:number;
    total_duration:number;
    average_rating:number;
}