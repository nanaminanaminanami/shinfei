// Fork default for Settings > Advanced > Custom CSS. Applies only to fresh installs
// (no persisted settings yet); it stays editable and can be turned off in Settings.
export const DEFAULT_CUSTOM_CSS = `[class$="library-background-overlay-module-overlay"] {
display:none !important;
}
.fs-feature-carousel-module-single-carousel-container .fs-feature-carousel-module-carousel-item {
border-top-left-radius:14px !important;
border-top-right-radius:14px !important;
border-bottom-right-radius:14px !important;
border-bottom-left-radius:14px !important;
}
.fs-feature-carousel-module-single-carousel-container .fs-feature-carousel-module-album-image-container {
border-top-left-radius:10px !important;
border-top-right-radius:10px !important;
border-bottom-right-radius:10px !important;
border-bottom-left-radius:10px !important;
box-shadow:rgba(0, 0, 0, 0.35) 0px 12px 28px;
}
.fs-featured-genres-module-grid {
display:flex !important;
row-gap:8px !important;
column-gap:8px !important;
padding-top:0px !important;
padding-right:0px !important;
padding-bottom:0px !important;
padding-left:0px !important;
flex-wrap:wrap;
}
.fs-featured-genres-module-genre-container {
min-height:32px !important;
border-top-left-radius:999px !important;
border-top-right-radius:999px !important;
border-bottom-right-radius:999px !important;
border-bottom-left-radius:999px !important;
}
.fs-featured-genres-module-genre-container::before {
top:50% !important;
bottom:auto !important;
left:14px !important;
width:8px !important;
height:8px !important;
border-top-left-radius:50%;
border-top-right-radius:50%;
border-bottom-right-radius:50%;
border-bottom-left-radius:50%;
transform:translateY(-50%);
}
.fs-featured-genres-module-genre-link {
min-height:32px !important;
padding-top:0px !important;
padding-right:14px !important;
padding-bottom:0px !important;
padding-left:30px !important;
font-size:13px !important;
}
.fs-featured-genres-module-genre-name {
margin-right:0px !important;
}
.fs-featured-genres-module-play-button-wrapper {
display:none !important;
}
div:has(> .fs-grid-carousel-module-grid-carousel) {
row-gap:24px !important;
column-gap:24px !important;
}
.fs-grid-carousel-module-grid .fs-item-card-module-container {
padding-top:0px !important;
padding-right:0px !important;
padding-bottom:0px !important;
padding-left:0px !important;
}
.fs-grid-carousel-module-grid .fs-item-card-module-image-container {
border-top-left-radius:10px !important;
border-top-right-radius:10px !important;
border-bottom-right-radius:10px !important;
border-bottom-left-radius:10px !important;
}
.fs-grid-carousel-module-grid .fs-item-card-module-detail-container > .fs-item-card-module-row:nth-child(n+3) {
display:none !important;
}
`;
