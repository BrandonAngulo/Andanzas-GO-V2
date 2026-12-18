import { supabase } from '../lib/supabaseClient';
import { UserProfile } from '../types';

export type ResidenceType = 'local' | 'colombia_visitor' | 'international_visitor';
export interface PrivateProfile {
    country: string | null;
    nationality: string | null;
    residence_type: ResidenceType | null;
}

export const userService = {
    async completeAdminTutorial(version: string): Promise<string> {
        const { data, error } = await supabase.rpc('complete_admin_tutorial', {
            tutorial_version: version
        });
        if (error) throw error;
        return data as string;
    },

    async getProfile(userId: string): Promise<UserProfile | null> {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) {
            // Self-Healing: If profile is missing (PGRST116), attempt to create it on the fly.
            // This handles legacy users or cases where the DB trigger might have been skipped.
            if (error.code === 'PGRST116') {
                console.warn("Profile missing for user, attempting to repair...", userId);
                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    if (user && user.id === userId) {
                        const newProfile = {
                            id: user.id,
                            email: user.email,
                            full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Explorador',
                            city: 'Cali',
                            language: 'es',
                            points: 0,
                            level: 1
                        };
                        const { data: createdProfile, error: createError } = await supabase
                            .from('profiles')
                            .insert(newProfile)
                            .select()
                            .single();

                        if (!createError) {
                            console.log("Profile repaired successfully.");
                            console.log("Profile repaired successfully.");
                            // Merge with metadata even for new profiles
                            return {
                                ...createdProfile,
                                travel_style: user.user_metadata?.travel_style,
                                accessibility_needs: user.user_metadata?.accessibility_needs
                            } as UserProfile;
                        } else {
                            if (createError.code === '23505') {
                                console.log("Profile created concurrently (race condition), refetching...");
                                return this.getProfile(userId);
                            }
                            console.error("Failed to repair profile:", createError);
                        }
                    }
                } catch (recoveryError: any) {
                    console.error("Unexpected error during profile recovery:", recoveryError);
                }
            }

            console.error('Error fetching profile:', error);
            return null;
        }
        // Fetch auth metadata to overlay travel_style and accessibility_needs
        const { data: { user } } = await supabase.auth.getUser();

        return {
            ...data,
            travel_style: user?.user_metadata?.travel_style,
            accessibility_needs: user?.user_metadata?.accessibility_needs,
            accessibility_preferences: data.accessibility_preferences || {}
        } as UserProfile;
    },

    /** Datos de origen (privados: tabla profile_private, solo visible para su dueño). */
    async getPrivateProfile(userId: string): Promise<PrivateProfile | null> {
        const { data, error } = await supabase
            .from('profile_private')
            .select('country, nationality, residence_type')
            .eq('user_id', userId)
            .maybeSingle();
        if (error) {
            console.error('Error fetching private profile:', error);
            return null;
        }
        return (data as PrivateProfile | null) ?? null;
    },

    async savePrivateProfile(userId: string, data: Partial<PrivateProfile>) {
        const { error } = await supabase
            .from('profile_private')
            .upsert({ user_id: userId, ...data, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        if (error) throw error;
    },

    /** Idioma preferido (columna profiles.language). Falla en silencio: no debe bloquear nada. */
    async updateLanguage(userId: string, language: 'es' | 'en') {
        const { error } = await supabase.from('profiles').update({ language }).eq('id', userId);
        if (error) console.error('Error updating language:', error);
    },

    async updateInterests(userId: string, interests: string[]) {
        const { error } = await supabase
            .from('profiles')
            .update({ interests })
            .eq('id', userId);
        if (error) throw error;
    },

    async updateProfileData(userId: string, data: { interests?: string[], travel_style?: string | null, accessibility_needs?: string[], accessibility_preferences?: Record<string, boolean>, avatar_url?: string, full_name?: string, city?: string, birth_date?: string, selected_avatar_id?: string, unlocked_banners?: string[], selected_banner_id?: string, banner_position?: { x: number; y: number; zoom: number } | null, saved_routes?: string[] }) {
        // Strategy: Update 'interests', 'full_name', 'city', 'avatar_url', 'selected_avatar_id', 'accessibility_preferences' in profiles table.
        // Update 'travel_style', 'accessibility_needs', 'avatar_url', 'full_name', 'city', 'birth_date' in auth.users metadata.

        const profileUpdates: any = {};
        if (data.interests) profileUpdates.interests = data.interests;
        if (data.full_name !== undefined) profileUpdates.full_name = data.full_name;
        if (data.city !== undefined) profileUpdates.city = data.city;
        if (data.avatar_url !== undefined) profileUpdates.avatar_url = data.avatar_url;
        if (data.accessibility_preferences !== undefined) profileUpdates.accessibility_preferences = data.accessibility_preferences;
        if (data.unlocked_banners !== undefined) profileUpdates.unlocked_banners = data.unlocked_banners;
        if (data.selected_banner_id !== undefined) profileUpdates.selected_banner_id = data.selected_banner_id;
        if (data.banner_position !== undefined) profileUpdates.banner_position = data.banner_position;
        if (data.saved_routes !== undefined) profileUpdates.saved_routes = data.saved_routes;
        // DO NOT update selected_avatar_id to prevent foreign key violations if the ID is not in avatar_presets table

        if (Object.keys(profileUpdates).length > 0) {
            const { error } = await supabase
                .from('profiles')
                .update(profileUpdates)
                .eq('id', userId);
            if (error) throw error;
        }

        const metadataToUpdate: any = {};
        if (data.travel_style !== undefined) metadataToUpdate.travel_style = data.travel_style;
        if (data.accessibility_needs !== undefined) metadataToUpdate.accessibility_needs = data.accessibility_needs;
        if (data.avatar_url !== undefined) metadataToUpdate.avatar_url = data.avatar_url;
        if (data.full_name !== undefined) metadataToUpdate.full_name = data.full_name;
        if (data.city !== undefined) metadataToUpdate.city = data.city;
        if (data.birth_date !== undefined) metadataToUpdate.birth_date = data.birth_date;

        if (Object.keys(metadataToUpdate).length > 0) {
            const { error } = await supabase.auth.updateUser({
                data: metadataToUpdate
            });
            if (error) console.error("Error updating user metadata:", error);
        }
    },

    async getSavedRoutes(userId: string): Promise<string[]> {
        const { data, error } = await supabase
            .from('profiles')
            .select('saved_routes')
            .eq('id', userId)
            .single();
        if (error) return [];
        return (data?.saved_routes as string[]) || [];
    },

    async saveRoute(userId: string, routeId: string): Promise<boolean> {
        const current = await this.getSavedRoutes(userId);
        if (current.includes(routeId)) return true;
        const { error } = await supabase
            .from('profiles')
            .update({ saved_routes: [...current, routeId] })
            .eq('id', userId);
        if (error) { console.error('Error saving route:', error); return false; }
        return true;
    },

    async unsaveRoute(userId: string, routeId: string): Promise<boolean> {
        const current = await this.getSavedRoutes(userId);
        const updated = current.filter(id => id !== routeId);
        const { error } = await supabase
            .from('profiles')
            .update({ saved_routes: updated })
            .eq('id', userId);
        if (error) { console.error('Error unsaving route:', error); return false; }
        return true;
    },

    async getFavorites(userId: string): Promise<string[]> {
        const { data, error } = await supabase
            .from('favorites')
            .select('site_id')
            .eq('user_id', userId);

        if (error) {
            console.error('Error fetching favorites:', error);
            return [];
        }
        // @ts-ignore
        return data.map((f: any) => f.site_id);
    },

    async addFavorite(userId: string, siteId: string) {
        const { error } = await supabase
            .from('favorites')
            .insert({ user_id: userId, site_id: siteId });
        if (error) throw error;
    },

    async removeFavorite(userId: string, siteId: string) {
        const { error } = await supabase
            .from('favorites')
            .delete()
            .eq('user_id', userId)
            .eq('site_id', siteId);
        if (error) throw error;
    },

    async getAvatarPresets(): Promise<any[]> {
        const { data, error } = await supabase
            .from('avatar_presets')
            .select('*')
            .eq('active', true)
            .order('order_index', { ascending: true });
        
        if (error) {
            console.error('Error fetching avatar presets:', error);
            return [];
        }
        return data || [];
    },

    // Admin methods for Avatars
    async getAllAvatarPresetsAdmin(): Promise<any[]> {
        const { data, error } = await supabase
            .from('avatar_presets')
            .select('*')
            .order('order_index', { ascending: true });
        if (error) {
            console.error('Error fetching admin avatar presets:', error);
            return [];
        }
        return data || [];
    },

    async createAvatarPreset(preset: any): Promise<any> {
        const { data, error } = await supabase
            .from('avatar_presets')
            .insert(preset)
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    async updateAvatarPreset(id: string, preset: any): Promise<any> {
        const { data, error } = await supabase
            .from('avatar_presets')
            .update(preset)
            .eq('id', id)
            .select()
            .single();
        if (error) throw error;
        return data;
    },

    async deleteAvatarPreset(id: string): Promise<boolean> {
        const { error } = await supabase
            .from('avatar_presets')
            .delete()
            .eq('id', id);
        if (error) {
            console.error('Error deleting avatar preset:', error);
            return false;
        }
        return true;
    },

    // Admin methods
    async getAllProfilesAdmin(): Promise<UserProfile[]> {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) {
            console.error('Error fetching admin profiles:', error);
            return [];
        }
        return data as UserProfile[];
    },

    async updateRole(userId: string, role: string): Promise<boolean> {
        const { error } = await supabase
            .from('profiles')
            .update({ role })
            .eq('id', userId);
        if (error) {
            console.error('Error updating user role:', error);
            return false;
        }
        return true;
    },

    async updateUserStatus(userId: string, status: 'active' | 'banned'): Promise<boolean> {
        const { error } = await supabase
            .from('profiles')
            .update({ status })
            .eq('id', userId);
        if (error) {
            console.error('Error updating user status:', error);
            return false;
        }
        return true;
    }
};
