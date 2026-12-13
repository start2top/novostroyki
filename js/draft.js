let draft = {};

export function setLeadDraft(next) {
  draft = next || {};
  document.dispatchEvent(new CustomEvent("lead:draft", { detail: draft }));
}

export function getLeadDraft() {
  return draft;
}
