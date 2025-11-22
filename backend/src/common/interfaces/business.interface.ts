export interface VoiceProfile {
  tone: string;
  industry: string;
  values: string[];
  keywords: string[];
  restrictions: string[];
}

export interface Business {
  id: string;
  name: string;
  email: string;
  logo_url: string;
  voice_profile: VoiceProfile;
  google_drive_folder_id: string;
  created_at: Date;
  updated_at: Date;
}
