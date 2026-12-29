/** Bütün dillərdə eyni açarlar olmalıdır (az / ru faylları buna uyğun gəlir) */
export type AppMessages = {
  sidebar: {
    ariaNav: string;
    brandTagline: string;
    lang: string;
    lightMode: string;
    darkMode: string;
    social: string;
    socialInstagram: string;
    socialFacebook: string;
    socialTelegram: string;
  };
  footer: {
    ariaFooter: string;
    totalViews: string;
    todayViews: string;
    rightsLine: string;
    citationLine: string;
  };
  ad: {
    ariaLabel: string;
    placeholder: string;
  };
  news: {
    today: string;
    latestTitle: string;
    homeGridTitle: string;
    allTitle: string;
    sectionAll: string;
    paginationPrev: string;
    paginationNext: string;
    paginationAria: string;
  };
  article: {
    backToHome: string;
    notFoundTitle: string;
    notFoundText: string;
    relatedTitle: string;
    relatedHint: string;
    share: string;
    copyLink: string;
    linkCopied: string;
  };
  notFound: {
    title: string;
    text: string;
    seoTitle: string;
  };
  nav: {
    ariaLabel: string;
    home: string;
    politics: string;
    economy: string;
    society: string;
    sports: string;
    incidents: string;
    world: string;
  };
  seo: {
    homeTitle: string;
    homeDescription: string;
    articleNotFoundTitle: string;
    articleNotFoundDescription: string;
  };
  common: {
    loading: string;
    error: string;
    emptyCategory: string;
    emptyHome: string;
  };
  search: {
    pageTitle: string;
    inputLabel: string;
    placeholder: string;
    submit: string;
    minLength: string;
    searching: string;
    resultsCount: string;
    noResults: string;
    seoTitle: string;
    seoDescription: string;
    navLabel: string;
    navPlaceholder: string;
  };
};
