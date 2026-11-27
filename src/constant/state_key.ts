export const STATE_KEYS = {
  // user related
  CREATE_USER: "create-user",
  ACTIVAITON_USER: "activate",
  RESET_PASSWORD: "reset-password",
  RE_INVITE_USER: "reinvite-user",

  // role related
  CREATE_ROLE: "create-role",
  DELETE_ROLE: "delete-role",

  DELETE_VENDOR: "delete-vendor",
  DELETE_PRODUCT: "delete-product",
  TOOGLE_FEATURE: "toogle-feature",

  //channel related
  TOGGLE_CHANNEL_FEATURE: "toggle-channel=feature",
  TOGGLE_CHANNEL_STATUS: "toggle-channel-status",

  RETRIEVE: "retrieve",
  APPROVE: "approve",
  REJECT: "reject",
  DELETE: "delete"
} as const;
