import React, { useState } from 'react';
import {
  Briefcase,
  Heart,
  Compass,
  Award,
  Plus,
  X,
  Sparkles,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

export const ResumeTab = ({ employee, isEditable, onSaveProfile }) => {
  const [profileData, setProfileData] = useState({
    about: employee.profile?.about || '',
    whatILove: employee.profile?.whatILove || '',
    interests: employee.profile?.interests || '',
    skills: employee.profile?.skills || [],
    certifications: employee.profile?.certifications || [],
  });

  const [newSkill, setNewSkill] = useState('');
  const [newCert, setNewCert] = useState({ title: '', issuedBy: '', year: '', credentialUrl: '' });
  const [showAddCert, setShowAddCert] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (newSkill.trim() && !profileData.skills.includes(newSkill.trim())) {
      setProfileData({
        ...profileData,
        skills: [...profileData.skills, newSkill.trim()],
      });
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    if (!isEditable) return;
    setProfileData({
      ...profileData,
      skills: profileData.skills.filter((s) => s !== skillToRemove),
    });
  };

  const handleAddCert = (e) => {
    e.preventDefault();
    if (newCert.title && newCert.issuedBy) {
      setProfileData({
        ...profileData,
        certifications: [...profileData.certifications, newCert],
      });
      setNewCert({ title: '', issuedBy: '', year: '', credentialUrl: '' });
      setShowAddCert(false);
    }
  };

  const handleRemoveCert = (index) => {
    if (!isEditable) return;
    setProfileData({
      ...profileData,
      certifications: profileData.certifications.filter((_, i) => i !== index),
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedSuccess(false);
    try {
      await onSaveProfile({ profile: profileData });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Bio / About Section */}
      <div className="glass-panel p-6 border border-slate-800">
        <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-cyan-400" />
          About Me
        </h3>
        {isEditable ? (
          <textarea
            rows="3"
            value={profileData.about}
            onChange={(e) => setProfileData({ ...profileData, about: e.target.value })}
            placeholder="Write a brief professional bio..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        ) : (
          <p className="text-sm text-slate-300 leading-relaxed">
            {profileData.about || 'No bio information provided yet.'}
          </p>
        )}
      </div>

      {/* What I Love About My Job */}
      <div className="glass-panel p-6 border border-slate-800">
        <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
          <Heart className="w-4 h-4 text-rose-400" />
          What I Love About My Job
        </h3>
        {isEditable ? (
          <textarea
            rows="2"
            value={profileData.whatILove}
            onChange={(e) => setProfileData({ ...profileData, whatILove: e.target.value })}
            placeholder="What motivates and inspires you in this role..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        ) : (
          <p className="text-sm text-slate-300 leading-relaxed">
            {profileData.whatILove || 'Collaborating with high-performing colleagues and solving challenging architectural problems.'}
          </p>
        )}
      </div>

      {/* Interests & Hobbies */}
      <div className="glass-panel p-6 border border-slate-800">
        <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
          <Compass className="w-4 h-4 text-purple-400" />
          My Interests & Hobbies
        </h3>
        {isEditable ? (
          <textarea
            rows="2"
            value={profileData.interests}
            onChange={(e) => setProfileData({ ...profileData, interests: e.target.value })}
            placeholder="Your hobbies, extracurriculars, reading interests..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-dark-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        ) : (
          <p className="text-sm text-slate-300 leading-relaxed">
            {profileData.interests || 'Open-source engineering, hiking, photography, and music synthesis.'}
          </p>
        )}
      </div>

      {/* Skills Section */}
      <div className="glass-panel p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            Skills & Competencies
          </h3>
          {isEditable && (
            <form onSubmit={handleAddSkill} className="flex items-center gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add new skill..."
                className="px-3 py-1.5 rounded-lg bg-dark-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                className="p-1.5 rounded-lg bg-cyan-500 text-dark-950 font-bold hover:bg-cyan-400 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {profileData.skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-dark-950 border border-slate-800 text-xs font-semibold text-cyan-300 shadow-sm"
            >
              <span>{skill}</span>
              {isEditable && (
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="text-slate-500 hover:text-rose-400 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </span>
          ))}
          {profileData.skills.length === 0 && (
            <span className="text-xs text-slate-500">No skills added yet.</span>
          )}
        </div>
      </div>

      {/* Certifications Section */}
      <div className="glass-panel p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-purple-400" />
            Certifications & Credentials
          </h3>
          {isEditable && (
            <button
              onClick={() => setShowAddCert(!showAddCert)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-950/80 border border-purple-500/40 text-xs font-semibold text-purple-300 hover:bg-purple-900 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>

        {/* Add Cert Form */}
        {showAddCert && (
          <form
            onSubmit={handleAddCert}
            className="p-4 mb-4 rounded-xl bg-dark-950 border border-slate-800 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={newCert.title}
                onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                placeholder="Certification Name (e.g. AWS Solutions Architect)"
                className="px-3 py-2 rounded-lg bg-dark-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <input
                type="text"
                required
                value={newCert.issuedBy}
                onChange={(e) => setNewCert({ ...newCert, issuedBy: e.target.value })}
                placeholder="Issuing Authority (e.g. Amazon Web Services)"
                className="px-3 py-2 rounded-lg bg-dark-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <input
                type="text"
                value={newCert.year}
                onChange={(e) => setNewCert({ ...newCert, year: e.target.value })}
                placeholder="Year (e.g. 2024)"
                className="px-3 py-2 rounded-lg bg-dark-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <input
                type="url"
                value={newCert.credentialUrl}
                onChange={(e) => setNewCert({ ...newCert, credentialUrl: e.target.value })}
                placeholder="Credential Verification URL (optional)"
                className="px-3 py-2 rounded-lg bg-dark-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddCert(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-800 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-purple-600 text-xs font-bold text-white hover:bg-purple-500"
              >
                Save Credential
              </button>
            </div>
          </form>
        )}

        {/* Certifications List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {profileData.certifications.map((cert, index) => (
            <div
              key={index}
              className="p-3.5 rounded-xl bg-dark-950 border border-slate-800/90 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{cert.title}</h4>
                  <p className="text-[11px] text-slate-400">
                    {cert.issuedBy} {cert.year ? `• ${cert.year}` : ''}
                  </p>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] text-cyan-400 hover:underline mt-1"
                    >
                      <span>Verify Credential</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>
              </div>
              {isEditable && (
                <button
                  type="button"
                  onClick={() => handleRemoveCert(index)}
                  className="text-slate-500 hover:text-rose-400 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
          {profileData.certifications.length === 0 && (
            <span className="text-xs text-slate-500 col-span-2">No certifications added.</span>
          )}
        </div>
      </div>

      {/* Save Button if Editable */}
      {isEditable && (
        <div className="flex items-center justify-end gap-3 pt-2">
          {savedSuccess && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Resume updated successfully!
            </span>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-bold text-sm text-dark-950 hover:opacity-90 transition-opacity shadow-neon-cyan disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Resume Changes'}
          </button>
        </div>
      )}
    </div>
  );
};
