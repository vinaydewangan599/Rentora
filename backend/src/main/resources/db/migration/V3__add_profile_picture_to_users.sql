-- ============================================================
-- Rentora  –  V3  –  Profile Picture on Users Table
-- ============================================================

-- Add profile_picture_url to users table
-- Every user (USER, HOST, ADMIN) can have a profile picture
ALTER TABLE users ADD COLUMN profile_picture_url VARCHAR(500);

-- Remove profile_picture_url from host_profiles
-- It does NOT belong there — shop_front_photo_url stays (business hosts only)
ALTER TABLE host_profiles DROP COLUMN profile_picture_url;