import { loadModuleJson } from "@/../i18n/loader";
import { useModuleTranslations } from "@/hooks/users/useModuleTranslations";

const languageId = await useModuleTranslations();
const labels = await loadModuleJson("users", languageId, "labels");
const t = (key) => labels[key] || key;

const UsersModals = {
  createEndpoint: "/users/create",
  editEndpoint: "/users/update",

  createFormFields: [
    {
      label: t("name"),
      name: "name",
      id: "us_name",
      type: "text",
      required: true,
      validationType: "onlyLettersNoAccents",
      colSize: 6,
      icon: "bi bi-person"
    },
    {
      label: t("last-name"),
      name: "last_name",
      id: "us_last_name",
      type: "text",
      required: true,
      validationType: "onlyLettersNoAccents",
      colSize: 6,
      icon: "bi bi-person-lines-fill"
    },
    {
      label: t("second-last-name"),
      name: "second_last_name",
      id: "us_second_last_name",
      type: "text",
      required: true,
      validationType: "onlyLettersNoAccents",
      colSize: 6,
      icon: "bi bi-person-lines-fill"
    },
    {
      label: t("username"),
      name: "username",
      id: "us_username",
      type: "text",
      required: true,
      validationType: "alphanumeric",
      colSize: 6,
      icon: "bi bi-person-badge"
    },
    {
      label: t("email"),
      name: "email",
      type: "composite",
      colSize: 12,
      subFields: [
        {
          label: t("email_local"),
          name: "email_local",
          id: "us_email_local",
          type: "text",
          required: true,
          validationType: "alphanumeric",
          colSize: 6,
          icon: "bi bi-envelope-at"
        },
        {
          label: t("domain"),
          name: "email_domain_id",
          id: "us_email_domain_id",
          type: "select",
          endpoint: "/domains/active",
          required: true,
          validationType: "selectRequired",
          submitValueField: "name",
          colSize: 6,
          icon: "bi bi-globe2"
        }
      ],
      compose: (values) => {
        const local = values.email_local || "";
        const domain = values.email_domain_id || "";
        return local && domain ? `${local}@${domain}` : "";
      },
      parse: (value) => {
        if (!value) return ["", ""];
        const [local, domain] = value.split("@");
        return [local || "", domain || ""];
      }
    },
    {
      label: t("password"),
      name: "password",
      id: "us_password",
      type: "password",
      required: true,
      validationType: "strongPassword",
      icon: "bi bi-shield-lock"
    },
    {
      label: t("role"),
      name: "role_id",
      id: "us_rol_id",
      type: "select",
      endpoint: "/roles/active",
      required: true,
      validationType: "selectRequired",
      colSize: 12,
      icon: "bi bi-people"
    },
    {
      label: t("status"),
      name: "status_id",
      id: "us_status_id",
      type: "hidden",
      endpoint: "/status/active",
      validationType: "selectRequired",
      customValue: 1,
      required: true,
      colSize: 6
    }
  ],

  editFormFields: [
    {
      label: "id",
      name: "id",
      id: "us_id",
      type: "hidden",
      required: true,
      validationType: "onlyLetters",
      primaryKey: true
    },
    {
      label: t("name"),
      name: "name",
      id: "us_name",
      type: "text",
      required: true,
      validationType: "onlyLettersNoAccents",
      colSize: 6,
      icon: "bi bi-person"
    },
    {
      label: t("last-name"),
      name: "last_name",
      id: "us_last_name",
      type: "text",
      required: true,
      validationType: "onlyLettersNoAccents",
      colSize: 6,
      icon: "bi bi-person-lines-fill"
    },
    {
      label: t("second-last-name"),
      name: "second_last_name",
      id: "us_second_last_name",
      type: "text",
      required: true,
      validationType: "onlyLettersNoAccents",
      colSize: 6,
      icon: "bi bi-person-lines-fill"
    },
    {
      label: t("username"),
      name: "username",
      id: "us_username",
      type: "text",
      required: true,
      validationType: "alphanumeric",
      colSize: 6,
      icon: "bi bi-person-badge"
    },
    {
      label: t("email"),
      name: "email",
      type: "composite",
      colSize: 12,
      subFields: [
        {
          label: t("email_local"),
          name: "email_local",
          id: "us_email_local",
          type: "text",
          required: true,
          validationType: "alphanumeric",
          colSize: 6,
          icon: "bi bi-envelope-at"
        },
        {
          label: t("domain"),
          name: "email_domain_id",
          id: "us_email_domain_id",
          type: "select",
          endpoint: "/domains/active",
          required: true,
          validationType: "selectRequired",
          submitValueField: "name",
          colSize: 6,
          icon: "bi bi-globe2"
        }
      ],
      compose: (values) => {
        const local = values.email_local || "";
        const domain = values.email_domain_id || "";
        return local && domain ? `${local}@${domain}` : "";
      },
      parse: (value) => {
        if (!value) return ["", ""];
        const [local, domain] = value.split("@");
        return [local || "", domain || ""];
      }
    },
    {
      label: t("roles"),
      name: "role_id",
      id: "us_rol_id",
      type: "select",
      endpoint: "/roles/active",
      required: true,
      validationType: "selectRequired",
      colSize: 12,
      icon: "bi bi-people"
    },
    {
      label: t("status"),
      name: "status_id",
      id: "us_status_id",
      type: "hidden",
      endpoint: "/status/active",
      validationType: "selectRequired",
      customValue: 1,
      required: true,
      colSize: 6
    }
  ]
};

export default UsersModals;
