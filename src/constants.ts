import { BookOpen, Compass, MessageCircle, ShieldCheck, Heart } from "lucide-react";

export const RESOURCES = [
  { 
    id: '1', 
    type: "Article", 
    title: "The Art of Listening", 
    icon: BookOpen, 
    category: "Communication",
    content: "Active listening is a skill that can be developed with practice. It involves fully concentrating on what is being said rather than just passively 'hearing' the message of the speaker. Active listening involves listening with all senses. As well as giving full attention to the speaker, it is important that the 'active listener' is also seen to be listening - otherwise the speaker may conclude that what they are talking about is uninteresting to the listener."
  },
  { 
    id: '2', 
    type: "Video", 
    title: "Building School Spirit", 
    icon: Compass, 
    category: "School Life",
    content: "School spirit is the sense of identity and community shared by members of an educational institution. It is often manifested in the display of school colors, participation in school events, and support for school teams. Building school spirit can lead to increased student engagement, better academic performance, and a more positive school climate."
  },
  { 
    id: '3', 
    type: "Blog", 
    title: "My First Week at School", 
    icon: MessageCircle, 
    category: "New Students",
    content: "The first week of school can be a whirlwind of emotions. From the excitement of meeting new people to the anxiety of navigating a new environment, there's a lot to process. In this blog post, I share my personal experiences and tips for making the most of your first week, including how to find your way around, how to introduce yourself to others, and how to stay organized."
  },
  { 
    id: '4', 
    type: "Guide", 
    title: "Conflict Resolution", 
    icon: ShieldCheck, 
    category: "Friendships",
    content: "Conflict is a natural part of any relationship. The key is to handle it in a way that is constructive rather than destructive. This guide provides practical tips for resolving conflicts with friends, including how to stay calm, how to listen to the other person's perspective, and how to find a solution that works for everyone."
  },
  { 
    id: '5', 
    type: "Article", 
    title: "Trust in Relationships", 
    icon: ShieldCheck, 
    category: "Friendships",
    content: "Trust is the foundation of any healthy relationship. It is built over time through consistent actions and honest communication. This article explores the importance of trust in friendships and provides tips for building and maintaining trust, as well as how to rebuild trust if it has been broken."
  },
  { 
    id: '6', 
    type: "Video", 
    title: "Effective Study Groups", 
    icon: BookOpen, 
    category: "Academics",
    content: "Study groups can be a great way to enhance your learning and stay motivated. However, they can also be a distraction if they are not well-organized. This video provides tips for forming and running an effective study group, including how to choose the right members, how to set goals, and how to stay on track."
  },
  { 
    id: '7', 
    type: "Blog", 
    title: "Overcoming Social Anxiety", 
    icon: Compass, 
    category: "Wellbeing",
    content: "Social anxiety is a common experience for many students. It can make it difficult to participate in class, join clubs, or even talk to peers. In this blog post, I share my personal journey with social anxiety and provide practical tips for overcoming it, including how to challenge negative thoughts and how to gradually expose yourself to social situations."
  },
  { 
    id: '8', 
    type: "Guide", 
    title: "Teacher-Student Dynamics", 
    icon: Compass, 
    category: "School Life",
    content: "The relationship between a teacher and a student is a unique and important one. A positive relationship can lead to increased student engagement and better academic performance. This guide provides tips for building a positive relationship with your teachers, including how to communicate effectively and how to show respect."
  },
  { 
    id: '9', 
    type: "Article", 
    title: "The Power of Empathy", 
    icon: Heart, 
    category: "Communication",
    content: "Empathy is the ability to understand and share the feelings of another. It is a critical skill for building positive relationships and creating a supportive community. This article explores the importance of empathy and provides practical tips for developing it, such as active listening and perspective-taking."
  },
  { 
    id: '10', 
    type: "Guide", 
    title: "Time Management for Students", 
    icon: BookOpen, 
    category: "Academics",
    content: "Effective time management is essential for academic success and personal wellbeing. This guide provides practical strategies for managing your time, including how to set goals, how to prioritize tasks, and how to avoid procrastination."
  }
];

export const CATEGORIES = ["All", "Communication", "School Life", "New Students", "Friendships", "Academics", "Wellbeing"];
