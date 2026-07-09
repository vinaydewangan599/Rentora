// src/pages/account/ProfileSettingsPage.jsx
import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import {
  User, Mail, Lock, Camera, Building2, CheckCircle2, Loader2,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { useAuth } from '../../hooks/useAuth'
import { updateUser, verifyEmailChange as verifyEmailChangeThunk } from '../../store/slices/authSlice'
import { useCloudinaryUpload } from '../../hooks/useCloudinaryUpload'
import userService from '../../services/userService'

// ── Small shared UI helpers ──────────────────────────────────
function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#344054] mb-1.5">{label}</label>
      {children}
    </div>
  )
}

const inputClass =
  'w-full h-11 px-3.5 rounded-xl border border-[#D0D5DD] text-sm text-[#101828] ' +
  'focus:outline-none focus:ring-2 focus:ring-[#08B63E]/20 focus:border-[#08B63E] transition-all'

export default function ProfileSettingsPage() {
  const { user, isHost } = useAuth()
  const dispatch = useDispatch()

  /* ══════════════════ BASIC INFO ══════════════════ */
  const [fullName, setFullName]       = useState(user?.fullName || '')
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '')
  const [basicSaving, setBasicSaving] = useState(false)

  const photo = useCloudinaryUpload('profile_pics', user?.profilePictureUrl)

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0]
    if (file) await photo.upload(file)
  }

  const handleSaveBasicInfo = async () => {
    if (!fullName.trim()) {
      toast.error('Full name is required')
      return
    }
    setBasicSaving(true)
    try {
      const updated = await userService.updateProfile({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        profilePictureUrl: photo.cloudinaryUrl || user?.profilePictureUrl || null,
      })
      dispatch(updateUser(updated))
      toast.success('Profile updated successfully')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setBasicSaving(false)
    }
  }

  /* ══════════════════ EMAIL CHANGE ══════════════════ */
  const [emailStep, setEmailStep]         = useState('idle') // 'idle' | 'form' | 'otp'
  const [emailPassword, setEmailPassword] = useState('')
  const [newEmail, setNewEmail]           = useState('')
  const [otpCode, setOtpCode]             = useState('')
  const [emailLoading, setEmailLoading]   = useState(false)

  const resetEmailFlow = () => {
    setEmailStep('idle')
    setEmailPassword('')
    setNewEmail('')
    setOtpCode('')
  }

  const handleInitiateEmailChange = async () => {
    if (!emailPassword || !newEmail) {
      toast.error('Enter your current password and new email')
      return
    }
    setEmailLoading(true)
    try {
      await userService.initiateEmailChange({ currentPassword: emailPassword, newEmail })
      toast.success('Verification code sent to your new email')
      setEmailStep('otp')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not send verification code')
    } finally {
      setEmailLoading(false)
    }
  }

  const handleVerifyEmailOtp = async () => {
    if (otpCode.length !== 6) {
      toast.error('Enter the 6-digit code')
      return
    }
    setEmailLoading(true)
    try {
      await dispatch(verifyEmailChangeThunk(otpCode)).unwrap()
      resetEmailFlow()
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Verification failed')
    } finally {
      setEmailLoading(false)
    }
  }

  /* ══════════════════ HOST PROFILE ══════════════════ */
  const [hostProfile, setHostProfile]   = useState(null)
  const [hostLoading, setHostLoading]   = useState(isHost)
  const [hostType, setHostType]         = useState('individual')
  const [hostBio, setHostBio]           = useState('')
  const [businessName, setBusinessName] = useState('')
  const [businessDesc, setBusinessDesc] = useState('')
  const [hostSaving, setHostSaving]     = useState(false)

  const shopPhoto = useCloudinaryUpload('shop_photos', hostProfile?.shopFrontPhotoUrl)

  useEffect(() => {
    if (!isHost) return
    let isMounted = true
    userService.getHostProfile()
      .then((data) => {
        if (!isMounted) return
        setHostProfile(data)
        setHostType((data.hostType || 'INDIVIDUAL').toLowerCase())
        setHostBio(data.hostBio || '')
        setBusinessName(data.businessName || '')
        setBusinessDesc(data.businessDescription || '')
      })
      .catch((err) => console.error('Failed to load host profile:', err))
      .finally(() => { if (isMounted) setHostLoading(false) })
    return () => { isMounted = false }
  }, [isHost])

  const handleShopPhotoChange = async (e) => {
    const file = e.target.files?.[0]
    if (file) await shopPhoto.upload(file)
  }

  const handleSaveHostProfile = async () => {
    if (!hostBio.trim() || hostBio.trim().length < 10) {
      toast.error('Host bio must be at least 10 characters')
      return
    }
    if (hostType === 'business' && (!businessName.trim() || !businessDesc.trim())) {
      toast.error('Business name and description are required for business hosts')
      return
    }
    setHostSaving(true)
    try {
      const updated = await userService.updateHostProfile({
        hostType,
        hostBio: hostBio.trim(),
        businessName: hostType === 'business' ? businessName.trim() : null,
        businessDescription: hostType === 'business' ? businessDesc.trim() : null,
        shopFrontPhotoUrl: hostType === 'business'
          ? (shopPhoto.cloudinaryUrl || hostProfile?.shopFrontPhotoUrl || null)
          : null,
      })
      setHostProfile(updated)
      toast.success('Host profile updated successfully')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update host profile')
    } finally {
      setHostSaving(false)
    }
  }

  /* ══════════════════ CHANGE PASSWORD ══════════════════ */
  const [currentPassword, setCurrentPassword]       = useState('')
  const [newPassword, setNewPassword]               = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [passwordSaving, setPasswordSaving]         = useState(false)

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast.error('Fill in all password fields')
      return
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters')
      return
    }
    if (newPassword !== confirmNewPassword) {
      toast.error('New passwords do not match')
      return
    }
    setPasswordSaving(true)
    try {
      await userService.changePassword({ currentPassword, newPassword, confirmNewPassword })
      toast.success('Password changed successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmNewPassword('')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <div className="max-w-[720px] mx-auto px-4 sm:px-6 py-10 space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-[#101828]">Profile Settings</h1>
        <p className="text-sm text-[#667085] mt-1">Manage your account information and security.</p>
      </div>

      {/* ═══════════════ BASIC INFO ═══════════════ */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
        <div className="flex items-center gap-2 mb-5">
          <User className="w-5 h-5 text-[#08B63E]" />
          <h2 className="text-base font-semibold text-[#101828]">Basic Information</h2>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="relative">
            {photo.previewUrl ? (
              <img src={photo.previewUrl} alt="Profile" className="w-20 h-20 rounded-full object-cover ring-2 ring-[#E6F9EE]" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#08B63E] flex items-center justify-center text-white font-bold text-2xl">
                {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
              </div>
            )}
            <label className="absolute bottom-0 right-0 w-7 h-7 bg-white border border-[#D0D5DD] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#F9FAFB] transition-colors">
              <Camera className="w-3.5 h-3.5 text-[#344054]" />
              <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </label>
          </div>
          <div>
            <p className="text-sm font-semibold text-[#101828]">Profile Photo</p>
            <p className="text-xs text-[#667085]">
              {photo.uploading ? `Uploading… ${photo.progress}%` : 'JPG or PNG, up to 5MB'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <Field label="Full Name">
            <input className={inputClass} value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </Field>
          <Field label="Phone Number">
            <input className={inputClass} value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Optional" />
          </Field>
        </div>

        <button
          onClick={handleSaveBasicInfo}
          disabled={basicSaving || photo.uploading}
          className="h-10 px-5 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {basicSaving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save Changes
        </button>
      </div>

      {/* ═══════════════ EMAIL ═══════════════ */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
        <div className="flex items-center gap-2 mb-5">
          <Mail className="w-5 h-5 text-[#08B63E]" />
          <h2 className="text-base font-semibold text-[#101828]">Email Address</h2>
        </div>

        {emailStep === 'idle' && (
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-sm font-medium text-[#101828]">{user?.email}</p>
              <p className="text-xs text-[#667085] mt-0.5">Your current, verified email address</p>
            </div>
            <button
              onClick={() => setEmailStep('form')}
              className="h-9 px-4 border border-[#D0D5DD] rounded-xl text-sm font-semibold text-[#344054] hover:border-[#08B63E] hover:text-[#08B63E] transition-colors"
            >
              Change Email
            </button>
          </div>
        )}

        {emailStep === 'form' && (
          <div className="space-y-4">
            <p className="text-xs text-[#667085]">
              For security, confirm your password and enter the new email you'd like to use.
              We'll send a verification code there before making the change.
            </p>
            <Field label="Current Password">
              <input type="password" className={inputClass} value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} />
            </Field>
            <Field label="New Email Address">
              <input type="email" className={inputClass} value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
            </Field>
            <div className="flex items-center gap-2">
              <button
                onClick={handleInitiateEmailChange}
                disabled={emailLoading}
                className="h-10 px-5 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {emailLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Send Verification Code
              </button>
              <button onClick={resetEmailFlow} className="h-10 px-4 text-sm font-semibold text-[#667085] hover:text-[#344054] transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}

        {emailStep === 'otp' && (
          <div className="space-y-4">
            <div className="flex items-start gap-2 bg-[#F2FAF5] border border-[#C3EDD4] rounded-xl p-3">
              <CheckCircle2 className="w-4 h-4 text-[#08B63E] mt-0.5 shrink-0" />
              <p className="text-xs text-[#067647]">
                We sent a 6-digit code to <strong>{newEmail}</strong>. Enter it below to confirm the change.
              </p>
            </div>
            <Field label="Verification Code">
              <input
                className={inputClass + ' tracking-[0.3em] font-semibold text-center'}
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
              />
            </Field>
            <div className="flex items-center gap-2">
              <button
                onClick={handleVerifyEmailOtp}
                disabled={emailLoading}
                className="h-10 px-5 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {emailLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Confirm Change
              </button>
              <button onClick={resetEmailFlow} className="h-10 px-4 text-sm font-semibold text-[#667085] hover:text-[#344054] transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ═══════════════ HOST & BUSINESS DETAILS ═══════════════ */}
      {isHost && (
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
          <div className="flex items-center gap-2 mb-5">
            <Building2 className="w-5 h-5 text-[#08B63E]" />
            <h2 className="text-base font-semibold text-[#101828]">Host & Business Details</h2>
          </div>

          {hostLoading ? (
            <div className="space-y-3">
              <div className="h-11 bg-[#F2F4F7] rounded-xl animate-pulse" />
              <div className="h-24 bg-[#F2F4F7] rounded-xl animate-pulse" />
            </div>
          ) : (
            <div className="space-y-5">
              <Field label="Host Type">
                <div className="grid grid-cols-2 gap-3">
                  {['individual', 'business'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setHostType(type)}
                      className={`h-11 rounded-xl border text-sm font-semibold capitalize transition-all ${
                        hostType === type
                          ? 'border-[#08B63E] bg-[#F2FAF5] text-[#08B63E]'
                          : 'border-[#D0D5DD] text-[#344054] hover:border-[#98A2B3]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </Field>

              <Field label="Host Bio">
                <textarea
                  className={inputClass + ' h-24 py-2.5 resize-none'}
                  value={hostBio}
                  onChange={(e) => setHostBio(e.target.value)}
                  maxLength={500}
                />
              </Field>

              {hostType === 'business' && (
                <>
                  <Field label="Business Name">
                    <input className={inputClass} value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                  </Field>
                  <Field label="Business Description">
                    <textarea
                      className={inputClass + ' h-20 py-2.5 resize-none'}
                      value={businessDesc}
                      onChange={(e) => setBusinessDesc(e.target.value)}
                      maxLength={200}
                    />
                  </Field>
                  <Field label="Shop Front Photo">
                    <div className="flex items-center gap-4">
                      {shopPhoto.previewUrl ? (
                        <img src={shopPhoto.previewUrl} alt="Shop front" className="w-20 h-20 rounded-xl object-cover border border-[#EAECF0]" />
                      ) : (
                        <div className="w-20 h-20 rounded-xl bg-[#F2F4F7] flex items-center justify-center border border-dashed border-[#D0D5DD]">
                          <Building2 className="w-6 h-6 text-[#D0D5DD]" />
                        </div>
                      )}
                      <label className="h-9 px-4 border border-[#D0D5DD] rounded-xl text-sm font-semibold text-[#344054] hover:border-[#08B63E] hover:text-[#08B63E] transition-colors cursor-pointer">
                        {shopPhoto.uploading ? `Uploading… ${shopPhoto.progress}%` : 'Upload Photo'}
                        <input type="file" accept="image/*" className="hidden" onChange={handleShopPhotoChange} />
                      </label>
                    </div>
                  </Field>
                </>
              )}

              <button
                onClick={handleSaveHostProfile}
                disabled={hostSaving || shopPhoto.uploading}
                className="h-10 px-5 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {hostSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Host Details
              </button>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════ CHANGE PASSWORD ═══════════════ */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
        <div className="flex items-center gap-2 mb-5">
          <Lock className="w-5 h-5 text-[#08B63E]" />
          <h2 className="text-base font-semibold text-[#101828]">Change Password</h2>
        </div>

        <div className="space-y-4 max-w-[420px]">
          <Field label="Current Password">
            <input type="password" className={inputClass} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </Field>
          <Field label="New Password">
            <input type="password" className={inputClass} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </Field>
          <Field label="Confirm New Password">
            <input type="password" className={inputClass} value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} />
          </Field>
          <button
            onClick={handleChangePassword}
            disabled={passwordSaving}
            className="h-10 px-5 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {passwordSaving && <Loader2 className="w-4 h-4 animate-spin" />}
            Update Password
          </button>
        </div>
      </div>
    </div>
  )
}