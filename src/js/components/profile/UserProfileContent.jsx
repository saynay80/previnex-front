import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import InputField from "@/components/shared/InputField";
import ImageRenderer from "@/components/images/ImageRenderer";
import apiService from "@/services/apiService.jsx";
import { FaPencilAlt, FaTimes } from "react-icons/fa";
import "../../../assets/css/profile.css";
import SweetAlert from "@/components/sweet/SweetAlert";
import ProfilePasswordModal from "@/components/profile/ModalProfile.jsx";
import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";
import { buildProfileUrl } from "@/utils/profile";
import SelectField from "@/components/shared/SelectField";
import ContentLoader from "@/components/loaders/ContentLoader";
import { mergeEncryptedCurrentUser } from "@/utils/secureStorage";

const emailRegexFull = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const emailLocalRegex = /^[A-Za-z0-9._%+-]*$/;
const buildEmail = (local, domain) => (local && domain ? `${local}@${domain}` : "");

const UserProfileContent = () => {
  const { user } = useParams();
  const globalUser = window.globalUser || {};

  const [userData, setUserData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [emailError, setEmailError] = useState("");
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [t, setT] = useState(() => (key) => key);
  const [tAlert, setTAlert] = useState(() => (key) => key);
  const fileInputRef = useRef(null);
  const [emailLocal, setEmailLocal] = useState("");
  const [emailDomain, setEmailDomain] = useState("");

  useEffect(() => {
    const fetchTranslations = async () => {
      const lang = await useModuleTranslations();
      const labels = await loadModuleJson("profile", lang, "labels");
      setT(() => (key) => labels[key] || key);

      const alerts = await loadModuleJson("profile", lang, "alerts");
      setTAlert(() => (key) => key.split(".").reduce((obj, part) => (obj?.[part] ?? key), alerts));
    };
    fetchTranslations();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const response = await apiService.get(`/users/${globalUser.id}`);

        const normalized = {
          ...response,
          profile_picture: buildProfileUrl(response?.profile_picture ?? ""),
        };

        const [local = "", domain = ""] = (normalized.email || "").split("@");
        setEmailLocal(local);
        setEmailDomain(domain);

        setUserData(normalized);
        setFormData(normalized);

        await mergeEncryptedCurrentUser(normalized);
        window.dispatchEvent(new CustomEvent("user:updated", { detail: normalized }));
      } catch (err) {
        console.error("Error cargando el perfil:", err);
      }
    })();
  }, [user]);

  const toggleEdit = () => {
    if (isEditing) {
      setFormData(userData);
      const [local = "", domain = ""] = (userData?.email || "").split("@");
      setEmailLocal(local);
      setEmailDomain(domain);
      setEmailError("");
    }
    setIsEditing(!isEditing);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    switch (name) {
      case "name":
      case "last_name":
      case "second_last_name":
        if (/^[a-zA-ZáéíóúÁÉÍÓÚñÑ ]*$/.test(value) || value === "") {
          setFormData({ ...formData, [name]: value });
        }
        break;

      case "email":
        if (value.startsWith(".") || value.startsWith('"')) {
          setEmailError(tAlert("validation.email_starts_invalid"));
        } else if (!emailRegexFull.test(value) && value !== "") {
          setEmailError(tAlert("validation.email_invalid"));
        } else {
          setEmailError("");
        }
        setFormData({ ...formData, [name]: value });
        break;

      case "username":
        if (/^[a-zA-Z0-9_]*$/.test(value) || value === "") {
          setFormData({ ...formData, [name]: value });
        }
        break;

      default:
        setFormData({ ...formData, [name]: value });
    }
  };

  const handleEmailLocalChange = (e) => {
    const value = e.target.value;

    if (value.startsWith(".") || value.startsWith('"')) {
      setEmailError(tAlert("validation.email_starts_invalid"));
    } else if (!emailLocalRegex.test(value)) {
      setEmailError(tAlert("validation.email_local_invalid_chars"));
    } else if (value === "") {
      setEmailError(tAlert("validation.email_local_required"));
    } else if (emailDomain) {
      const full = buildEmail(value, emailDomain);
      setEmailError(emailRegexFull.test(full) ? "" : tAlert("validation.email_invalid"));
    } else {
      setEmailError("");
    }

    setEmailLocal(value);
    setFormData((prev) => ({ ...prev, email: buildEmail(value, emailDomain) }));
  };

  const handleDomainSelect = (_name, submitValue) => {
    const full = buildEmail(emailLocal, submitValue);
    if (emailLocal && submitValue) {
      setEmailError(emailRegexFull.test(full) ? "" : tAlert("validation.email_invalid"));
    } else {
      setEmailError("");
    }
    setEmailDomain(submitValue);
    setFormData((prev) => ({ ...prev, email: full }));
  };

  const emailFullOk = emailLocal && emailDomain && emailRegexFull.test(buildEmail(emailLocal, emailDomain)) && !emailError;

  const emailLocalState = emailError ? "is-invalid" : emailFullOk ? "is-valid" : "";
  const emailDomainState = emailError ? "is-invalid" : emailFullOk ? "is-valid" : "";

  const isFormValid = () => {
    return !(
      emailError ||
      !formData.name ||
      !formData.last_name ||
      !formData.username ||
      (isEditing ? !emailLocal || !emailDomain || !emailRegexFull.test(buildEmail(emailLocal, emailDomain)) : !formData.email)
    );
  };

  const saveChanges = async () => {
    const emailToSend = isEditing ? buildEmail(emailLocal, emailDomain) : formData.email;

    try {
      await apiService.put(`/users/update/${globalUser.id}`, { ...formData, email: emailToSend });

      const updated = { ...formData, email: emailToSend };
      setUserData(updated);

      await mergeEncryptedCurrentUser(updated);
      window.dispatchEvent(new CustomEvent("user:updated", { detail: updated }));

      setIsEditing(false);
      SweetAlert("success", {
        title: tAlert("profile_updated.title"),
        text: tAlert("profile_updated.text"),
      });
    } catch (err) {
      console.error("Error guardando cambios:", err);
      SweetAlert("error", {
        title: tAlert("save_error.title"),
        text: tAlert("save_error.text"),
      });
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      await SweetAlert("error", { text: tAlert("image_only") });
      return;
    }

    const formDataImage = new FormData();
    formDataImage.append("profile_picture", file);

    try {
      const response = await apiService.postMultipart(`/users/${globalUser.id}/upload-profile`, formDataImage);

      if (response?.status && response?.image_url) {
        const freshUrl = response.image_url;

        setFormData((prev) => ({ ...prev, profile_picture: `${freshUrl}?v=${Date.now()}` }));
        setUserData((prev) => ({ ...prev, profile_picture: freshUrl, updated_at: new Date().toISOString() }));

        await mergeEncryptedCurrentUser({ profile_picture: freshUrl, updated_at: new Date().toISOString() });

        window.dispatchEvent(new CustomEvent("profile:updated", { detail: { image_url: freshUrl } }));

        SweetAlert("success", {
          title: tAlert("image_updated.title"),
          text: tAlert("image_updated.text"),
        });
      }
    } catch (err) {
      console.error("Error al subir imagen:", err);
      SweetAlert("error", { text: tAlert("image_upload_error") });
    }
  };

  if (!userData) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: "100vh" }}>
        <ContentLoader />
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className={`profile-card ${isEditing ? "profile-card--editing" : ""}`}>
        <div className="profile-card-header" />
        <div className="profile-card-avatar-wrapper">
          <div className="profile-avatar">
            <ImageRenderer
              imageName={formData.profile_picture || "previnex.png"}
              style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }}
            />

            <button className="btn btn-sm btn-secondary change-photo-btn" onClick={() => fileInputRef.current?.click()} title={t("change_photo")}>
              {t("change_photo")}
            </button>
            <input type="file" accept="image/*" ref={fileInputRef} style={{ display: "none" }} onChange={handleImageChange} />

            <button className="btn btn-sm btn-light profile-edit-toggle" onClick={toggleEdit}>
              {isEditing ? <FaTimes /> : <FaPencilAlt />}
            </button>
          </div>
        </div>

        <div className="profile-card-scroll">
          <div className="profile-card-body">
            <div className="profile-header-text text-center">
              <h5 className="profile-name">{`${formData.name} ${formData.last_name} ${formData.second_last_name}`}</h5>
              <p className="profile-username">
                {t("username")}: {formData.username}
              </p>
            </div>

            <div className="profile-actions-top d-flex justify-content-center mb-3">
              <button type="button" className="btn profile-edit-btn" onClick={toggleEdit} title={isEditing ? t("cancel_edit") : t("edit_data")}>
                {isEditing ? (
                  <>
                    <FaTimes className="me-1" />
                    {t("cancel")}
                  </>
                ) : (
                  <>
                    <FaPencilAlt className="me-1" />
                    {t("edit_data")}
                  </>
                )}
              </button>
            </div>

            <div className="row g-3">
              {["name", "last_name", "second_last_name"].map((field) => (
                <div className="col-md-4" key={field}>
                  {isEditing ? (
                    <InputField type="text" name={field} label={t(field)} className="d-flex flex-row" value={formData[field]} onChange={handleInputChange} />
                  ) : (
                    <div className="profile-field">
                      <small className="profile-field-label">{t(field)}</small>
                      <p className="profile-field-value">{formData[field]}</p>
                    </div>
                  )}
                </div>
              ))}

              <div className="col-12">
                {!isEditing ? (
                  <div className="profile-field">
                    <small className="profile-field-label">{t("email")}</small>
                    <p className="profile-field-value mb-0">{formData.email}</p>
                  </div>
                ) : (
                  <>
                    <div className="row g-2 align-items-end">
                      <div className="col-md-6">
                        <InputField
                          type="text"
                          name="email_local"
                          label={t("email_local")}
                          value={emailLocal}
                          onChange={handleEmailLocalChange}
                          placeholder={t("email_local_ph")}
                          className={emailLocalState}
                        />
                      </div>
                      <div className="col-md-6">
                        <SelectField
                          name="email_domain"
                          id="email_domain"
                          label={t("domain")}
                          endpoint="/domains/active"
                          submitValueField="name"
                          value={emailDomain}
                          customValue={emailDomain}
                          onChange={handleDomainSelect}
                          validationState={emailDomainState}
                        />
                      </div>
                    </div>
                    {emailError && <p className="text-danger mt-1 mb-0">{emailError}</p>}
                  </>
                )}
              </div>

              <div className="col-12">
                {!isEditing && <small className="profile-field-label d-block">{t("username")}</small>}
                {isEditing ? <InputField type="text" name="username" label={t("username")} value={formData.username} onChange={handleInputChange} /> : <p className="profile-field-value mb-0">{formData.username}</p>}
              </div>

              <div className="col-md-6">
                <small className="profile-field-label">{t("role")}</small>
                <p className="profile-field-value">{formData.role?.name || t("no_data")}</p>
              </div>

              <div className="col-md-6">
                <small className="profile-field-label">{t("status")}</small>
                <p className="profile-field-value">{formData.status?.name || t("no_data")}</p>
              </div>
            </div>

            <hr className="my-4" />

            <div className="profile-section">
              <h6 className="profile-section-title">{t("title-laboral-information")}</h6>
              <p className="mb-1">
                <strong>{t("organization")}:</strong> {formData.organization?.name || t("no_data")}
              </p>
            </div>

            <div className="profile-footer d-flex justify-content-between align-items-center mt-3">
              <span className="profile-password-link" onClick={() => setShowPasswordModal(true)}>
                {t("password_question")}
              </span>

              {isEditing && (
                <button className="btn profile-save-btn" onClick={saveChanges} disabled={!isFormValid()}>
                  {t("save_changes")}
                </button>
              )}
            </div>
          </div>
        </div>

        {showPasswordModal && <ProfilePasswordModal user={userData} onClose={() => setShowPasswordModal(false)} />}
      </div>
    </div>
  );
};

export default UserProfileContent;
