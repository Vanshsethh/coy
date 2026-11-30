export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  city: string;
  college: string | null;
  interests: string[];
  occupation: string | null;
}

export interface ProfileRow {
  id: string;
  name: string;
  age: number;
  photo_url: string;
  bio: string;
  city: string;
  college: string | null;
  interests: string[] | string;
  occupation: string | null;
}

export function mapRowToPublicProfile(row: ProfileRow): PublicProfile {
  const interests =
    typeof row.interests === 'string'
      ? (JSON.parse(row.interests) as string[])
      : row.interests;

  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photoUrl: row.photo_url,
    bio: row.bio,
    city: row.city,
    college: row.college,
    interests: Array.isArray(interests) ? interests : [],
    occupation: row.occupation,
  };
}

