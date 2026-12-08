import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MdEdit, MdPhotoCamera } from "react-icons/md";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getPictureSrc, getProfile, uploadPicture } from "../../api/services";
import { errorMessage } from "../../api/client";
import { useAsync } from "../../hooks";
import { Avatar, ErrorState, PageHeader, RoleBadge, Spinner } from "../../components/Feedback";
import { resizeImage } from "../../utils/format";

export default function Profile() {
  const { user } = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);
  const { data, loading, error, reload, setData } = useAsync(() => getProfile(user.id), [user.id]);
  const [picture, setPicture] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (data) getPictureSrc(user.id, data.hasPicture).then(setPicture);
  }, [data, user.id]);

  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    setUploading(true);
    try {
      const small = await resizeImage(file);
      await uploadPicture(user.id, small);
      setData({ ...data, hasPicture: true });
      toast.success("Profile picture updated.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <Spinner label="Loading profile…" />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const fullName = [data.firstname, data.lastname].filter(Boolean).join(" ");
  const rows = [
    ["First name", data.firstname],
    ["Last name", data.lastname],
    ["Gender", data.gender],
  ];
  const contact = [
    ["Email", data.email || user.email],
    ["Phone", data.phone],
    ["Address", data.address],
  ];

  return (
    <>
      <PageHeader
        title="My profile"
        actions={
          <Link to="/dashboard/profile/edit" className="btn btn-primary">
            <MdEdit /> Edit profile
          </Link>
        }
      />
      <div className="profile-layout">
        <div className="card profile-card">
          <div className="profile-avatar">
            <Avatar src={picture} name={fullName || user.name} size={132} />
            <button
              className="avatar-upload"
              onClick={() => fileRef.current.click()}
              disabled={uploading}
              aria-label="Upload picture"
            >
              <MdPhotoCamera />
            </button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
          </div>
          <h2>{fullName || user.name}</h2>
          <p className="muted">@{user.name}</p>
          <RoleBadge role={user.role} />
          <button className="btn btn-outline btn-sm top-gap" onClick={() => fileRef.current.click()} disabled={uploading}>
            {uploading ? "Uploading…" : "Upload picture"}
          </button>
        </div>
        <div className="profile-info">
          <div className="card form-section">
            <h2>Basic information</h2>
            <dl className="detail-list">
              {rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v || <span className="muted">Not set</span>}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="card form-section">
            <h2>Contact information</h2>
            <dl className="detail-list">
              {contact.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v || <span className="muted">Not set</span>}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </>
  );
}
