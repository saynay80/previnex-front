import { loadModuleJson } from '@/../i18n/loader';
import { useModuleTranslations } from '@/hooks/users/useModuleTranslations';

export const usePreregistrationConfig = async () => {
  const languageId = await useModuleTranslations();
  const texts = await loadModuleJson('preregistration', languageId);

  const tLabel = (key) => texts?.form?.labels?.[key] || key;
  const tPlaceholder = (key) => texts?.form?.placeholders?.[key] || '';
  const tButton = (key) => texts?.form?.buttons?.[key] || key;

  const form = {
    fields: [
      {
        name: 'name',
        label: tLabel('name'),
        type: 'text',
        validationType: 'textWithSymbols',
        required: true,
        placeholder: tPlaceholder('name'),
      },
      {
        name: 'last_name',
        label: tLabel('last_name'),
        type: 'text',
        validationType: 'textWithSymbols',
        required: false,
        placeholder: tPlaceholder('last_name'),
      },
      {
        name: 'second_last_name',
        label: tLabel('second_last_name'),
        type: 'text',
        validationType: 'textWithSymbols',
        required: false,
        placeholder: tPlaceholder('second_last_name'),
      },
      {
        name: 'email',
        label: tLabel('email'),
        type: 'email',
        validationType: 'email',
        required: true,
        placeholder: tPlaceholder('email'),
      },
      {
        name: 'password',
        label: tLabel('password'),
        type: 'password',
        validationType: 'textWithSymbols',
        required: true,
        icon: 'bi bi-eye-slash',
        placeholder: tPlaceholder('password'),
      },
      {
        name: 'password_confirmation',
        label: tLabel('password_confirmation'),
        type: 'password',
        validationType: 'textWithSymbols',
        required: true,
        icon: 'bi bi-eye-slash',
        placeholder: tPlaceholder('password_confirmation'),
      },
      {
        name: 'language',
        label: tLabel('language'),
        type: 'select',
        useManual: true,
        optionsManual: [
          { label: 'Español (ES)', value: '1' },
          { label: 'English (EN)', value: '2' },
          { label: '中国人 (ZH)', value: '3' },
        ],
        validationType: 'selectRequired',
        required: true,
      },
    ],

    buttons: [
      {
        label: tButton('submit'),
        width: 'w-100',
        action: 'submit',
      },
    ],
  };

  return { texts, form };
};
