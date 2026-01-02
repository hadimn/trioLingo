export interface Course{
    course_id:number;
    title:string;
    description:string;
    level:'beginner' | 'intermediate' | 'advanced';
    topics:string[];
    video_url:string;
    image_url:string;
    language:string;
    order:number;
    created_at:string;
}