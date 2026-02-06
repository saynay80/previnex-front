const types = {
  Creation: {
    spa: (...args) => 'creó nuevos productos.',
    eng: (...args) => 'created new products.',
    zho: (...args) => '创建了一篇帖子',
  },
  Publication: {
    spa: (saleMethod) => `creó una publicación en ${saleMethod}.`,
    eng: (saleMethod) => `created a publication in ${saleMethod}.`,
    zho: (saleMethod) => `在 ${saleMethod} 创建了一篇帖子`,
  },
  Deletion: {
    spa: (saleMethod) => `eliminó una publicación de ${saleMethod}.`,
    eng: (saleMethod) => `deleted a publication from ${saleMethod}.`,
    zho: (saleMethod) => `从 ${saleMethod} 删除了一个商品`,
  },
};

export const generateName = (publication, user, type, lang = 1) => {
  const { name: userName, last_name: userLastname } = user;
  const { name: notificationType } = type;
  const { name: saleMethod } = publication.sale_method;
  const userFullName = `${userName} ${userLastname}`;

  if (lang === 1) {
    return `${userFullName} ${types[notificationType].spa(saleMethod)}`;
  }

  if (lang === 2) {
    return `${userFullName} ${types[notificationType].eng(saleMethod)}`;
  }

  if (lang === 3) {
    return `${userFullName} ${types[notificationType].zho(saleMethod)}`;
  }
};
