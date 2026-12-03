"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name2 in all)
      __defProp(target, name2, { get: all[name2], enumerable: true });
  };

  // node_modules/@devvit/protos/json/devvit/ui/effects/v1alpha/effect.js
  var EffectType;
  var init_effect = __esm({
    "node_modules/@devvit/protos/json/devvit/ui/effects/v1alpha/effect.js"() {
      (function(EffectType2) {
        EffectType2[EffectType2["EFFECT_REALTIME_SUB"] = 0] = "EFFECT_REALTIME_SUB";
        EffectType2[EffectType2["EFFECT_RERENDER_UI"] = 1] = "EFFECT_RERENDER_UI";
        EffectType2[EffectType2["EFFECT_RELOAD_PART"] = 2] = "EFFECT_RELOAD_PART";
        EffectType2[EffectType2["EFFECT_SHOW_FORM"] = 3] = "EFFECT_SHOW_FORM";
        EffectType2[EffectType2["EFFECT_SHOW_TOAST"] = 4] = "EFFECT_SHOW_TOAST";
        EffectType2[EffectType2["EFFECT_NAVIGATE_TO_URL"] = 5] = "EFFECT_NAVIGATE_TO_URL";
        EffectType2[EffectType2["EFFECT_SET_INTERVALS"] = 7] = "EFFECT_SET_INTERVALS";
        EffectType2[EffectType2["EFFECT_CREATE_ORDER"] = 8] = "EFFECT_CREATE_ORDER";
        EffectType2[EffectType2["EFFECT_WEB_VIEW"] = 9] = "EFFECT_WEB_VIEW";
        EffectType2[EffectType2["EFFECT_CAN_RUN_AS_USER"] = 11] = "EFFECT_CAN_RUN_AS_USER";
        EffectType2[EffectType2["EFFECT_TELEMETRY"] = 12] = "EFFECT_TELEMETRY";
        EffectType2[EffectType2["EFFECT_UPDATE_REQUEST_CONTEXT"] = 13] = "EFFECT_UPDATE_REQUEST_CONTEXT";
        EffectType2[EffectType2["EFFECT_SCREENSHOT_RESPONSE"] = 14] = "EFFECT_SCREENSHOT_RESPONSE";
        EffectType2[EffectType2["EFFECT_LOGIN_PROMPT"] = 15] = "EFFECT_LOGIN_PROMPT";
        EffectType2[EffectType2["EFFECT_PROMOTED_TELEMETRY"] = 16] = "EFFECT_PROMOTED_TELEMETRY";
        EffectType2[EffectType2["EFFECT_EXPOSE_EXPERIMENT"] = 17] = "EFFECT_EXPOSE_EXPERIMENT";
        EffectType2[EffectType2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(EffectType || (EffectType = {}));
    }
  });

  // node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/user_progress.js
  var WebViewUserProgressEffect_State;
  var init_user_progress = __esm({
    "node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/user_progress.js"() {
      (function(WebViewUserProgressEffect_State2) {
        WebViewUserProgressEffect_State2[WebViewUserProgressEffect_State2["UNSPECIFIED"] = 0] = "UNSPECIFIED";
        WebViewUserProgressEffect_State2[WebViewUserProgressEffect_State2["STARTED"] = 1] = "STARTED";
        WebViewUserProgressEffect_State2[WebViewUserProgressEffect_State2["COMPLETED"] = 2] = "COMPLETED";
        WebViewUserProgressEffect_State2[WebViewUserProgressEffect_State2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(WebViewUserProgressEffect_State || (WebViewUserProgressEffect_State = {}));
    }
  });

  // node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/post_message.js
  var WebViewInternalMessageScope;
  var init_post_message = __esm({
    "node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/post_message.js"() {
      (function(WebViewInternalMessageScope2) {
        WebViewInternalMessageScope2[WebViewInternalMessageScope2["CLIENT"] = 0] = "CLIENT";
        WebViewInternalMessageScope2[WebViewInternalMessageScope2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(WebViewInternalMessageScope || (WebViewInternalMessageScope = {}));
    }
  });

  // node_modules/@devvit/shared-types/client/emit-effect.js
  var webViewInternalMessageType, emitEffect;
  var init_emit_effect = __esm({
    "node_modules/@devvit/shared-types/client/emit-effect.js"() {
      init_effect();
      init_post_message();
      webViewInternalMessageType = "devvit-internal";
      emitEffect = (effect, requestId) => {
        const message = {
          ...effect,
          realtimeEffect: effect.realtime,
          // to-do: remove deprecated field.
          id: requestId,
          scope: WebViewInternalMessageScope.CLIENT,
          type: webViewInternalMessageType
        };
        if (effect.showToast || effect.navigateToUrl) {
          message.effect = effect;
        }
        parent.postMessage(message, "*");
      };
    }
  });

  // node_modules/@devvit/shared-types/user-progress.js
  var userProgressStateHeader;
  var init_user_progress2 = __esm({
    "node_modules/@devvit/shared-types/user-progress.js"() {
      userProgressStateHeader = "x-devvit-user-progress";
    }
  });

  // node_modules/@devvit/client/effects/user-progress.js
  function initUserProgress() {
    const fetch2 = globalThis.fetch;
    if (fetch2[userProgressFetch])
      return;
    const wrappedFetch = async (input, init) => {
      const response = await fetch2(input, init);
      const url = new URL(input instanceof Request ? input.url : input, location.href);
      if (url.origin === location.origin && url.pathname.startsWith("/api/") && !response.redirected) {
        try {
          notifyUserProgress(response);
        } catch (error) {
          console.error("Failed to deliver user progress notification", error);
        }
      }
      return response;
    };
    wrappedFetch[userProgressFetch] = true;
    globalThis.fetch = wrappedFetch;
  }
  function notifyUserProgress(response) {
    const progress = response.headers.get(userProgressStateHeader);
    const state = progress === "STARTED" ? WebViewUserProgressEffect_State.STARTED : progress === "COMPLETED" ? WebViewUserProgressEffect_State.COMPLETED : void 0;
    if (state !== void 0) {
      emitEffect({ type: EffectType.EFFECT_WEB_VIEW, userProgress: { state } });
    }
  }
  var userProgressFetch;
  var init_user_progress3 = __esm({
    "node_modules/@devvit/client/effects/user-progress.js"() {
      init_effect();
      init_user_progress();
      init_emit_effect();
      init_user_progress2();
      userProgressFetch = /* @__PURE__ */ Symbol.for("@devvit/client/user-progress");
    }
  });

  // node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/immersive_mode.js
  var WebViewImmersiveMode;
  var init_immersive_mode = __esm({
    "node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/immersive_mode.js"() {
      (function(WebViewImmersiveMode2) {
        WebViewImmersiveMode2[WebViewImmersiveMode2["UNSPECIFIED"] = 0] = "UNSPECIFIED";
        WebViewImmersiveMode2[WebViewImmersiveMode2["INLINE_MODE"] = 1] = "INLINE_MODE";
        WebViewImmersiveMode2[WebViewImmersiveMode2["IMMERSIVE_MODE"] = 2] = "IMMERSIVE_MODE";
        WebViewImmersiveMode2[WebViewImmersiveMode2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(WebViewImmersiveMode || (WebViewImmersiveMode = {}));
    }
  });

  // node_modules/@devvit/shared-types/client/telemetry.js
  var init_telemetry = __esm({
    "node_modules/@devvit/shared-types/client/telemetry.js"() {
      init_effect();
      init_emit_effect();
    }
  });

  // node_modules/@devvit/shared-types/constants.js
  var init_constants = __esm({
    "node_modules/@devvit/shared-types/constants.js"() {
    }
  });

  // node_modules/@devvit/shared-types/webbit.js
  var init_webbit = __esm({
    "node_modules/@devvit/shared-types/webbit.js"() {
    }
  });

  // node_modules/@devvit/client/effects/web-view-mode.js
  function getWebViewMode() {
    return webViewMode(devvit.webViewMode);
  }
  function initWebViewMode() {
    addEventListener("message", onWebViewMessage);
  }
  function onWebViewMessage(ev) {
    if (ev.data?.type !== "devvit-message")
      return;
    if (!ev.data?.data?.immersiveModeEvent)
      return;
    const mode = getWebViewMode();
    for (const listener of modeListeners)
      listener(mode);
  }
  function webViewMode(mode) {
    switch (mode) {
      case WebViewImmersiveMode.IMMERSIVE_MODE:
        return "expanded";
      case WebViewImmersiveMode.INLINE_MODE:
      case WebViewImmersiveMode.UNRECOGNIZED:
      case WebViewImmersiveMode.UNSPECIFIED:
      case void 0:
        return "inline";
      default:
        mode;
        throw Error(`${mode} not a WebViewImmersiveMode`);
    }
  }
  var modeListeners;
  var init_web_view_mode = __esm({
    "node_modules/@devvit/client/effects/web-view-mode.js"() {
      init_effect();
      init_immersive_mode();
      init_emit_effect();
      init_telemetry();
      init_constants();
      init_webbit();
      modeListeners = /* @__PURE__ */ new Set();
    }
  });

  // node_modules/@devvit/client/clientContext.js
  var context;
  var init_clientContext = __esm({
    "node_modules/@devvit/client/clientContext.js"() {
      context = globalThis.devvit?.context;
    }
  });

  // node_modules/@devvit/client/effects/ad-payload.js
  var init_ad_payload = __esm({
    "node_modules/@devvit/client/effects/ad-payload.js"() {
    }
  });

  // node_modules/@devvit/client/effects/experiments.js
  var init_experiments = __esm({
    "node_modules/@devvit/client/effects/experiments.js"() {
      init_emit_effect();
    }
  });

  // node_modules/@devvit/client/effects/helpers/form-types.js
  var init_form_types = __esm({
    "node_modules/@devvit/client/effects/helpers/form-types.js"() {
    }
  });

  // node_modules/@devvit/client/effects/login-prompt.js
  var init_login_prompt = __esm({
    "node_modules/@devvit/client/effects/login-prompt.js"() {
      init_effect();
      init_emit_effect();
    }
  });

  // node_modules/@devvit/shared-types/thing-navigation.js
  var init_thing_navigation = __esm({
    "node_modules/@devvit/shared-types/thing-navigation.js"() {
    }
  });

  // node_modules/@devvit/shared-types/web-view-scripts-constants.js
  var devvitScriptFileName, devvitScriptUrl, redditUrlFromPostId;
  var init_web_view_scripts_constants = __esm({
    "node_modules/@devvit/shared-types/web-view-scripts-constants.js"() {
      devvitScriptFileName = "devvit.v1.min.js";
      devvitScriptUrl = `https://webview.devvit.net/scripts/${devvitScriptFileName}`;
      redditUrlFromPostId = (postId) => {
        const postWithoutPrefix = postId.replace("t3_", "");
        return `https://reddit.com/r/_/comments/${postWithoutPrefix}`;
      };
    }
  });

  // node_modules/@devvit/client/effects/navigate-to.js
  function navigateToPost(postId, options) {
    const normalizedUrl = new URL(redditUrlFromPostId(postId));
    const devvitShare = {};
    if (options?.title !== void 0) {
      devvitShare.title = options.title;
    }
    if (options?.presentation === "expanded") {
      devvitShare.presentation = 1;
    }
    if (devvitShare.title !== void 0 || devvitShare.presentation !== void 0) {
      normalizedUrl.searchParams.set("devvitshare", JSON.stringify(devvitShare));
    }
    emitNavigationEffect(normalizedUrl.toString());
  }
  function emitNavigationEffect(url) {
    void emitEffect({
      navigateToUrl: { url },
      type: 5
    });
  }
  var init_navigate_to = __esm({
    "node_modules/@devvit/client/effects/navigate-to.js"() {
      init_emit_effect();
      init_thing_navigation();
      init_web_view_scripts_constants();
    }
  });

  // node_modules/@devvit/protos/json/reddit/devvit/app_permission/v1/app_permission.js
  var ConsentStatus, Scope;
  var init_app_permission = __esm({
    "node_modules/@devvit/protos/json/reddit/devvit/app_permission/v1/app_permission.js"() {
      (function(ConsentStatus2) {
        ConsentStatus2[ConsentStatus2["CONSENT_STATUS_UNKNOWN"] = 0] = "CONSENT_STATUS_UNKNOWN";
        ConsentStatus2[ConsentStatus2["REVOKED"] = 1] = "REVOKED";
        ConsentStatus2[ConsentStatus2["GRANTED"] = 2] = "GRANTED";
        ConsentStatus2[ConsentStatus2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(ConsentStatus || (ConsentStatus = {}));
      (function(Scope2) {
        Scope2[Scope2["SCOPE_UNKNOWN"] = 0] = "SCOPE_UNKNOWN";
        Scope2[Scope2["SUBMIT_POST"] = 1] = "SUBMIT_POST";
        Scope2[Scope2["SUBMIT_COMMENT"] = 2] = "SUBMIT_COMMENT";
        Scope2[Scope2["SUBSCRIBE_TO_SUBREDDIT"] = 3] = "SUBSCRIBE_TO_SUBREDDIT";
        Scope2[Scope2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(Scope || (Scope = {}));
    }
  });

  // node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/context.js
  var Client, Height, ShareParam_Presentation;
  var init_context = __esm({
    "node_modules/@devvit/protos/json/devvit/ui/effects/web_view/v1alpha/context.js"() {
      (function(Client2) {
        Client2[Client2["CLIENT_UNSPECIFIED"] = 0] = "CLIENT_UNSPECIFIED";
        Client2[Client2["ANDROID"] = 1] = "ANDROID";
        Client2[Client2["IOS"] = 2] = "IOS";
        Client2[Client2["SHREDDIT"] = 3] = "SHREDDIT";
        Client2[Client2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(Client || (Client = {}));
      (function(Height2) {
        Height2[Height2["HEIGHT_UNSPECIFIED"] = 0] = "HEIGHT_UNSPECIFIED";
        Height2[Height2["REGULAR"] = 1] = "REGULAR";
        Height2[Height2["TALL"] = 2] = "TALL";
        Height2[Height2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(Height || (Height = {}));
      (function(ShareParam_Presentation2) {
        ShareParam_Presentation2[ShareParam_Presentation2["PRESENTATION_UNSPECIFIED"] = 0] = "PRESENTATION_UNSPECIFIED";
        ShareParam_Presentation2[ShareParam_Presentation2["EXPANDED"] = 1] = "EXPANDED";
        ShareParam_Presentation2[ShareParam_Presentation2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(ShareParam_Presentation || (ShareParam_Presentation = {}));
    }
  });

  // node_modules/@devvit/shared-types/assert.js
  var init_assert = __esm({
    "node_modules/@devvit/shared-types/assert.js"() {
    }
  });

  // node_modules/@devvit/shared-types/tid.js
  var T_PREFIX;
  var init_tid = __esm({
    "node_modules/@devvit/shared-types/tid.js"() {
      init_assert();
      (function(T_PREFIX2) {
        T_PREFIX2["COMMENT"] = "t1_";
        T_PREFIX2["ACCOUNT"] = "t2_";
        T_PREFIX2["LINK"] = "t3_";
        T_PREFIX2["MESSAGE"] = "t4_";
        T_PREFIX2["SUBREDDIT"] = "t5_";
        T_PREFIX2["AWARD"] = "t6_";
      })(T_PREFIX || (T_PREFIX = {}));
    }
  });

  // node_modules/@devvit/web-view-scripts/client.js
  var init_client = __esm({
    "node_modules/@devvit/web-view-scripts/client.js"() {
      init_web_view_scripts_constants();
    }
  });

  // node_modules/jwt-decode/build/esm/index.js
  var InvalidTokenError;
  var init_esm = __esm({
    "node_modules/jwt-decode/build/esm/index.js"() {
      InvalidTokenError = class extends Error {
      };
      InvalidTokenError.prototype.name = "InvalidTokenError";
    }
  });

  // node_modules/@devvit/web-view-scripts/token.js
  var init_token = __esm({
    "node_modules/@devvit/web-view-scripts/token.js"() {
      init_effect();
      init_emit_effect();
      init_esm();
      init_devvit_global();
    }
  });

  // node_modules/@devvit/web-view-scripts/devvit-global.js
  var init_devvit_global = __esm({
    "node_modules/@devvit/web-view-scripts/devvit-global.js"() {
      init_context();
      init_tid();
      init_webbit();
      init_client();
      init_token();
    }
  });

  // node_modules/@devvit/client/effects/run-as-user.js
  var init_run_as_user = __esm({
    "node_modules/@devvit/client/effects/run-as-user.js"() {
      init_app_permission();
      init_emit_effect();
      init_devvit_global();
    }
  });

  // node_modules/@devvit/shared-types/client/share.js
  var init_share = __esm({
    "node_modules/@devvit/shared-types/client/share.js"() {
    }
  });

  // node_modules/@devvit/client/effects/share.js
  var init_share2 = __esm({
    "node_modules/@devvit/client/effects/share.js"() {
      init_effect();
      init_emit_effect();
      init_share();
      init_constants();
      init_web_view_scripts_constants();
    }
  });

  // node_modules/@devvit/client/effects/helpers/assert-valid-form-fields.js
  var init_assert_valid_form_fields = __esm({
    "node_modules/@devvit/client/effects/helpers/assert-valid-form-fields.js"() {
    }
  });

  // node_modules/@devvit/protos/json/devvit/ui/form_builder/v1alpha/type.js
  var FormFieldType;
  var init_type = __esm({
    "node_modules/@devvit/protos/json/devvit/ui/form_builder/v1alpha/type.js"() {
      (function(FormFieldType2) {
        FormFieldType2[FormFieldType2["STRING"] = 0] = "STRING";
        FormFieldType2[FormFieldType2["PARAGRAPH"] = 1] = "PARAGRAPH";
        FormFieldType2[FormFieldType2["NUMBER"] = 2] = "NUMBER";
        FormFieldType2[FormFieldType2["BOOLEAN"] = 3] = "BOOLEAN";
        FormFieldType2[FormFieldType2["LIST"] = 4] = "LIST";
        FormFieldType2[FormFieldType2["SELECTION"] = 5] = "SELECTION";
        FormFieldType2[FormFieldType2["GROUP"] = 6] = "GROUP";
        FormFieldType2[FormFieldType2["IMAGE"] = 7] = "IMAGE";
        FormFieldType2[FormFieldType2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(FormFieldType || (FormFieldType = {}));
    }
  });

  // node_modules/@devvit/shared/types/menu-item.js
  var init_menu_item = __esm({
    "node_modules/@devvit/shared/types/menu-item.js"() {
    }
  });

  // node_modules/@devvit/shared/types/settings.js
  var init_settings = __esm({
    "node_modules/@devvit/shared/types/settings.js"() {
    }
  });

  // node_modules/@devvit/protos/json/devvit/events/v1alpha/events.js
  var EventSource, DeletionReason;
  var init_events = __esm({
    "node_modules/@devvit/protos/json/devvit/events/v1alpha/events.js"() {
      (function(EventSource2) {
        EventSource2[EventSource2["UNKNOWN_EVENT_SOURCE"] = 0] = "UNKNOWN_EVENT_SOURCE";
        EventSource2[EventSource2["USER"] = 1] = "USER";
        EventSource2[EventSource2["ADMIN"] = 2] = "ADMIN";
        EventSource2[EventSource2["MODERATOR"] = 3] = "MODERATOR";
        EventSource2[EventSource2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(EventSource || (EventSource = {}));
      (function(DeletionReason2) {
        DeletionReason2[DeletionReason2["UNSPECIFIED_DELETION_REASON"] = 0] = "UNSPECIFIED_DELETION_REASON";
        DeletionReason2[DeletionReason2["SPAM"] = 1] = "SPAM";
        DeletionReason2[DeletionReason2["LEGAL"] = 2] = "LEGAL";
        DeletionReason2[DeletionReason2["OTHER"] = 3] = "OTHER";
        DeletionReason2[DeletionReason2["UNKNOWN"] = 4] = "UNKNOWN";
        DeletionReason2[DeletionReason2["EXPLICIT_CONTENT"] = 5] = "EXPLICIT_CONTENT";
        DeletionReason2[DeletionReason2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(DeletionReason || (DeletionReason = {}));
    }
  });

  // node_modules/@devvit/protos/json/devvit/reddit/v2alpha/postv2.js
  var CrowdControlLevel, DistinguishType;
  var init_postv2 = __esm({
    "node_modules/@devvit/protos/json/devvit/reddit/v2alpha/postv2.js"() {
      (function(CrowdControlLevel2) {
        CrowdControlLevel2[CrowdControlLevel2["OFF"] = 0] = "OFF";
        CrowdControlLevel2[CrowdControlLevel2["LENIENT"] = 1] = "LENIENT";
        CrowdControlLevel2[CrowdControlLevel2["MEDIUM"] = 2] = "MEDIUM";
        CrowdControlLevel2[CrowdControlLevel2["STRICT"] = 3] = "STRICT";
        CrowdControlLevel2[CrowdControlLevel2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(CrowdControlLevel || (CrowdControlLevel = {}));
      (function(DistinguishType2) {
        DistinguishType2[DistinguishType2["NULL_VALUE"] = 0] = "NULL_VALUE";
        DistinguishType2[DistinguishType2["ADMIN"] = 1] = "ADMIN";
        DistinguishType2[DistinguishType2["GOLD"] = 2] = "GOLD";
        DistinguishType2[DistinguishType2["GOLD_AUTO"] = 3] = "GOLD_AUTO";
        DistinguishType2[DistinguishType2["YES"] = 4] = "YES";
        DistinguishType2[DistinguishType2["SPECIAL"] = 5] = "SPECIAL";
        DistinguishType2[DistinguishType2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(DistinguishType || (DistinguishType = {}));
    }
  });

  // node_modules/@devvit/protos/json/devvit/reddit/v2alpha/subredditv2.js
  var SubredditType, SubredditRating, SubredditTypeV2, SubredditRatingV2;
  var init_subredditv2 = __esm({
    "node_modules/@devvit/protos/json/devvit/reddit/v2alpha/subredditv2.js"() {
      (function(SubredditType2) {
        SubredditType2[SubredditType2["ARCHIVED"] = 0] = "ARCHIVED";
        SubredditType2[SubredditType2["EMPLOYEES_ONLY"] = 1] = "EMPLOYEES_ONLY";
        SubredditType2[SubredditType2["GOLD_ONLY"] = 2] = "GOLD_ONLY";
        SubredditType2[SubredditType2["GOLD_RESTRICTED"] = 3] = "GOLD_RESTRICTED";
        SubredditType2[SubredditType2["PRIVATE"] = 4] = "PRIVATE";
        SubredditType2[SubredditType2["PUBLIC"] = 5] = "PUBLIC";
        SubredditType2[SubredditType2["RESTRICTED"] = 6] = "RESTRICTED";
        SubredditType2[SubredditType2["USER"] = 7] = "USER";
        SubredditType2[SubredditType2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(SubredditType || (SubredditType = {}));
      (function(SubredditRating2) {
        SubredditRating2[SubredditRating2["UNKNOWN_SUBREDDIT_RATING"] = 0] = "UNKNOWN_SUBREDDIT_RATING";
        SubredditRating2[SubredditRating2["E"] = 1] = "E";
        SubredditRating2[SubredditRating2["M1"] = 2] = "M1";
        SubredditRating2[SubredditRating2["M2"] = 3] = "M2";
        SubredditRating2[SubredditRating2["D"] = 4] = "D";
        SubredditRating2[SubredditRating2["V"] = 5] = "V";
        SubredditRating2[SubredditRating2["X"] = 6] = "X";
        SubredditRating2[SubredditRating2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(SubredditRating || (SubredditRating = {}));
      (function(SubredditTypeV22) {
        SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_UNSPECIFIED"] = 0] = "SUBREDDIT_TYPE_UNSPECIFIED";
        SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_UNKNOWN"] = 1] = "SUBREDDIT_TYPE_UNKNOWN";
        SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_ARCHIVED"] = 2] = "SUBREDDIT_TYPE_ARCHIVED";
        SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_EMPLOYEES_ONLY"] = 3] = "SUBREDDIT_TYPE_EMPLOYEES_ONLY";
        SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_GOLD_ONLY"] = 4] = "SUBREDDIT_TYPE_GOLD_ONLY";
        SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_GOLD_RESTRICTED"] = 5] = "SUBREDDIT_TYPE_GOLD_RESTRICTED";
        SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_PRIVATE"] = 6] = "SUBREDDIT_TYPE_PRIVATE";
        SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_PUBLIC"] = 7] = "SUBREDDIT_TYPE_PUBLIC";
        SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_RESTRICTED"] = 8] = "SUBREDDIT_TYPE_RESTRICTED";
        SubredditTypeV22[SubredditTypeV22["SUBREDDIT_TYPE_USER"] = 9] = "SUBREDDIT_TYPE_USER";
        SubredditTypeV22[SubredditTypeV22["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(SubredditTypeV2 || (SubredditTypeV2 = {}));
      (function(SubredditRatingV22) {
        SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_UNSPECIFIED"] = 0] = "SUBREDDIT_RATING_UNSPECIFIED";
        SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_UNKNOWN"] = 1] = "SUBREDDIT_RATING_UNKNOWN";
        SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_E"] = 2] = "SUBREDDIT_RATING_E";
        SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_M1"] = 3] = "SUBREDDIT_RATING_M1";
        SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_M2"] = 4] = "SUBREDDIT_RATING_M2";
        SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_D"] = 5] = "SUBREDDIT_RATING_D";
        SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_V"] = 6] = "SUBREDDIT_RATING_V";
        SubredditRatingV22[SubredditRatingV22["SUBREDDIT_RATING_X"] = 7] = "SUBREDDIT_RATING_X";
        SubredditRatingV22[SubredditRatingV22["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(SubredditRatingV2 || (SubredditRatingV2 = {}));
    }
  });

  // node_modules/@devvit/shared/types/triggers.js
  var init_triggers = __esm({
    "node_modules/@devvit/shared/types/triggers.js"() {
      init_events();
      init_events();
      init_postv2();
      init_subredditv2();
    }
  });

  // node_modules/@devvit/shared/types/ui-response.js
  var init_ui_response = __esm({
    "node_modules/@devvit/shared/types/ui-response.js"() {
    }
  });

  // node_modules/@devvit/shared-types/json.js
  var init_json = __esm({
    "node_modules/@devvit/shared-types/json.js"() {
    }
  });

  // node_modules/@devvit/shared-types/shared/baseContext.js
  var init_baseContext = __esm({
    "node_modules/@devvit/shared-types/shared/baseContext.js"() {
    }
  });

  // node_modules/@devvit/shared-types/shared/form.js
  var SettingScope;
  var init_form = __esm({
    "node_modules/@devvit/shared-types/shared/form.js"() {
      (function(SettingScope2) {
        SettingScope2["Installation"] = "installation";
        SettingScope2["App"] = "app";
      })(SettingScope || (SettingScope = {}));
    }
  });

  // node_modules/@devvit/shared/index.js
  var init_shared = __esm({
    "node_modules/@devvit/shared/index.js"() {
      init_menu_item();
      init_settings();
      init_triggers();
      init_ui_response();
      init_json();
      init_baseContext();
      init_form();
      init_tid();
    }
  });

  // node_modules/@devvit/client/effects/helpers/get-form-values.js
  var init_get_form_values = __esm({
    "node_modules/@devvit/client/effects/helpers/get-form-values.js"() {
      init_type();
      init_shared();
    }
  });

  // node_modules/@devvit/client/effects/helpers/transform-form.js
  var init_transform_form = __esm({
    "node_modules/@devvit/client/effects/helpers/transform-form.js"() {
      init_type();
      init_shared();
    }
  });

  // node_modules/@devvit/client/effects/show-form.js
  var init_show_form = __esm({
    "node_modules/@devvit/client/effects/show-form.js"() {
      init_emit_effect();
      init_assert_valid_form_fields();
      init_get_form_values();
      init_transform_form();
    }
  });

  // node_modules/@devvit/client/effects/show-toast.js
  var init_show_toast = __esm({
    "node_modules/@devvit/client/effects/show-toast.js"() {
      init_emit_effect();
    }
  });

  // node_modules/@devvit/shared-types/PostData.js
  var init_PostData = __esm({
    "node_modules/@devvit/shared-types/PostData.js"() {
    }
  });

  // node_modules/@devvit/client/index.js
  var init_client2 = __esm({
    "node_modules/@devvit/client/index.js"() {
      init_user_progress3();
      init_web_view_mode();
      init_clientContext();
      init_ad_payload();
      init_experiments();
      init_form_types();
      init_login_prompt();
      init_navigate_to();
      init_run_as_user();
      init_share2();
      init_show_form();
      init_show_toast();
      init_web_view_mode();
      init_PostData();
      initWebViewMode();
      initUserProgress();
    }
  });

  // node_modules/@devvit/payments/client/purchase.js
  var init_purchase = __esm({
    "node_modules/@devvit/payments/client/purchase.js"() {
      init_effect();
      init_emit_effect();
    }
  });

  // node_modules/@devvit/protos/json/devvit/ui/effect_types/v1alpha/create_order.js
  var OrderResultStatus;
  var init_create_order = __esm({
    "node_modules/@devvit/protos/json/devvit/ui/effect_types/v1alpha/create_order.js"() {
      (function(OrderResultStatus2) {
        OrderResultStatus2[OrderResultStatus2["STATUS_CANCELLED"] = 0] = "STATUS_CANCELLED";
        OrderResultStatus2[OrderResultStatus2["STATUS_SUCCESS"] = 1] = "STATUS_SUCCESS";
        OrderResultStatus2[OrderResultStatus2["STATUS_ERROR"] = 2] = "STATUS_ERROR";
        OrderResultStatus2[OrderResultStatus2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(OrderResultStatus || (OrderResultStatus = {}));
    }
  });

  // node_modules/@devvit/payments/client/index.js
  var init_client3 = __esm({
    "node_modules/@devvit/payments/client/index.js"() {
      init_purchase();
      init_create_order();
    }
  });

  // node_modules/@devvit/protos/json/devvit/ui/effects/v1alpha/realtime_subscriptions.js
  var RealtimeSubscriptionStatus;
  var init_realtime_subscriptions = __esm({
    "node_modules/@devvit/protos/json/devvit/ui/effects/v1alpha/realtime_subscriptions.js"() {
      (function(RealtimeSubscriptionStatus2) {
        RealtimeSubscriptionStatus2[RealtimeSubscriptionStatus2["REALTIME_SUBSCRIBED"] = 0] = "REALTIME_SUBSCRIBED";
        RealtimeSubscriptionStatus2[RealtimeSubscriptionStatus2["REALTIME_UNSUBSCRIBED"] = 1] = "REALTIME_UNSUBSCRIBED";
        RealtimeSubscriptionStatus2[RealtimeSubscriptionStatus2["UNRECOGNIZED"] = -1] = "UNRECOGNIZED";
      })(RealtimeSubscriptionStatus || (RealtimeSubscriptionStatus = {}));
    }
  });

  // node_modules/@devvit/realtime/client/realtime.js
  var init_realtime = __esm({
    "node_modules/@devvit/realtime/client/realtime.js"() {
      init_effect();
      init_realtime_subscriptions();
      init_emit_effect();
    }
  });

  // node_modules/@devvit/realtime/client/index.js
  var init_client4 = __esm({
    "node_modules/@devvit/realtime/client/index.js"() {
      init_realtime();
    }
  });

  // node_modules/@devvit/web/client/index.js
  var init_client5 = __esm({
    "node_modules/@devvit/web/client/index.js"() {
      init_client2();
      init_client3();
      init_client4();
    }
  });

  // src/client/devvitNav.ts
  var devvitNav_exports = {};
  __export(devvitNav_exports, {
    toPost: () => toPost
  });
  function toPost(id) {
    navigateToPost(id);
  }
  var init_devvitNav = __esm({
    "src/client/devvitNav.ts"() {
      "use strict";
      init_client5();
    }
  });

  // src/domain/law.ts
  var COLORS = ["red", "blue", "green", "yellow"];
  var SHAPES = ["circle", "square", "triangle", "star"];
  var PARITIES = ["even", "odd"];
  var SEED_LAW = "Ban red";
  var DOCKET_SIZE = 12;
  var HOUSE_CURVE = [1, 2, 2, 3, 3, 4, 4];
  var HOUSE_CHAINS = [
    [SEED_LAW, "Allow red stars", "Ban odd squares", "Allow odd blue squares"],
    ["Ban circles", "Allow even circles", "Ban yellow", "Allow yellow stars"],
    ["Ban odd", "Allow odd green", "Ban blue triangles", "Allow even blue"]
  ];
  function houseLaws(day, community) {
    const i = (day - 1) % 7, week = Math.floor((day - 1) / 7);
    const need = HOUSE_CURVE[i] - community.length;
    if (need <= 0) return [];
    const taken = new Set(community);
    return HOUSE_CHAINS[week % HOUSE_CHAINS.length].filter((t2) => !taken.has(t2)).slice(0, need).reverse();
  }
  var RE = /^(ban|allow)(?: (even|odd))?(?: (red|blue|green|yellow))?(?: (circle|square|triangle|star)s?)?[.!]?$/;
  function parseBill(text) {
    const m = RE.exec(text.trim().toLowerCase().split(/\s+/).join(" "));
    if (!m || !m[2] && !m[3] && !m[4]) return null;
    const b = { verdict: m[1] };
    if (m[2]) b.parity = m[2];
    if (m[3]) b.color = m[3];
    if (m[4]) b.shape = m[4];
    return b;
  }
  var billText = (b) => [b.verdict === "ban" ? "Ban" : "Allow", b.parity, b.color, b.shape && `${b.shape}s`].filter(Boolean).join(" ");
  function canonicalBill(text) {
    const b = parseBill(text);
    return b && billText(b);
  }
  var matches = (b, e) => (!b.color || b.color === e.color) && (!b.shape || b.shape === e.shape) && (!b.parity || b.parity === "even" === (e.number % 2 === 0));
  function judge(laws, e) {
    for (const text of laws) {
      const b = parseBill(text);
      if (b && matches(b, e)) return { verdict: b.verdict, law: text };
    }
    return { verdict: "allow", law: null };
  }
  function rng(seed) {
    let a = seed * 2654435761 >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t2 = Math.imul(a ^ a >>> 15, a | 1);
      t2 = t2 + Math.imul(t2 ^ t2 >>> 7, t2 | 61) ^ t2;
      return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(xs, r) {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  function docket(day, laws, size = DOCKET_SIZE) {
    const r = rng(day + 1);
    const all = [];
    for (const color of COLORS) for (const shape of SHAPES) for (let number = 1; number <= 9; number++) all.push({ color, shape, number });
    const deck = shuffle(all, r);
    const isBan = (e) => judge(laws, e).verdict === "ban";
    const contested = (e) => {
      const j = judge(laws, e);
      if (j.verdict !== "allow" || j.law === null) return false;
      return laws.slice(laws.indexOf(j.law) + 1).some((t2) => {
        const b = parseBill(t2);
        return !!b && b.verdict === "ban" && matches(b, e);
      });
    };
    const bans = deck.filter(isBan);
    const free = deck.filter((e) => !isBan(e));
    const allows = [...free.filter(contested).slice(0, 3), ...free.filter((e) => !contested(e))];
    const half = Math.floor(size / 2);
    let picked = [...bans.slice(0, half), ...allows.slice(0, size - Math.min(half, bans.length))];
    if (picked.length < size) picked = [...bans.slice(0, size - allows.length), ...allows];
    return shuffle(picked, r);
  }

  // src/application/play.ts
  var LIMIT_MS = 6e4;
  var newGame = (day, laws) => ({ phase: "ready", day, laws, exhibits: docket(day, laws), index: 0, correct: 0, history: [], last: null, startedAt: 0, elapsedMs: 0 });
  var start = (g2, now) => g2.phase === "ready" ? { ...g2, phase: "play", startedAt: now } : g2;
  function tick(g2, now) {
    return g2.phase === "play" && now - g2.startedAt >= LIMIT_MS ? { ...g2, phase: "done", elapsedMs: LIMIT_MS } : g2;
  }
  function rule(g0, v, now) {
    const g2 = tick(g0, now);
    if (g2.phase !== "play") return g2;
    const exhibit2 = g2.exhibits[g2.index];
    const j = judge(g2.laws, exhibit2);
    const ok = j.verdict === v;
    const index = g2.index + 1;
    const done = index >= g2.exhibits.length;
    return {
      ...g2,
      index,
      correct: g2.correct + (ok ? 1 : 0),
      history: [...g2.history, { exhibit: exhibit2, verdict: v, ok, law: j.law }],
      last: ok ? "right" : { exhibit: exhibit2, law: j.law, right: j.verdict },
      phase: done ? "done" : "play",
      elapsedMs: now - g2.startedAt
    };
  }

  // src/domain/rules.ts
  var MAX_LEN = 80;
  var MIN_SCORE = 1;
  var DEFAULT_LIFESPAN = 5;
  var BANNED_WORDS = ["씨발", "병신", "fuck", "shit", "nsfw"];
  var URL_RE = /(https?:\/\/|www\.)/i;
  var initialState = () => ({
    day: 0,
    active: [],
    precedents: [],
    ledger: { rulesAdopted: 0, precedents: 0, daysWithoutAdoption: 0, commentsSeen: 0 }
  });
  var normalize = (t2) => t2.split(/\s+/).filter(Boolean).join(" ");
  var expiresDay = (r) => r.adoptedDay + r.lifespanDays;
  var cpLen = (s) => Array.from(s).length;
  function isBanned(c) {
    const t2 = normalize(c.body);
    if (c.removed || !t2 || cpLen(t2) > MAX_LEN) return true;
    if (URL_RE.test(t2)) return true;
    const low = t2.toLowerCase();
    return BANNED_WORDS.some((w) => low.includes(w));
  }
  function eligible(c, active) {
    if (isBanned(c) || c.score < MIN_SCORE) return false;
    const t2 = normalize(c.body);
    return active.every((r) => normalize(r.text) !== t2);
  }
  var cmpStr = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  function pickWinner(comments, active = []) {
    const pool = comments.filter((c) => eligible(c, active));
    if (pool.length === 0) return null;
    return [...pool].sort((a, b) => b.score - a.score || a.seq - b.seq || cmpStr(a.id, b.id))[0];
  }
  var precedentLine = (r, day) => `「${normalize(r.text)}」 ${r.lifespanDays}일 시행, ${day}일차 만료`;
  function sunset(active, day) {
    const keep = [];
    const gone = [];
    for (const r of active) {
      if (expiresDay(r) <= day) gone.push({ ruleId: r.id, expiredDay: day, line: precedentLine(r, day), commentId: r.commentId, adoptedDay: r.adoptedDay });
      else keep.push(r);
    }
    return { keep, gone };
  }
  function advance(s, comments, lifespanDays = DEFAULT_LIFESPAN) {
    const day = s.day + 1;
    const { keep, gone } = sunset(s.active, day);
    const winner = pickWinner(comments, keep);
    let active = keep;
    let { rulesAdopted, daysWithoutAdoption } = s.ledger;
    if (winner === null) daysWithoutAdoption += 1;
    else {
      active = [...keep, {
        id: `r${rulesAdopted + 1}`,
        text: normalize(winner.body),
        adoptedDay: day,
        lifespanDays,
        author: winner.author,
        score: winner.score,
        commentId: winner.id
      }];
      rulesAdopted += 1;
    }
    return {
      day,
      active,
      precedents: [...s.precedents, ...gone],
      ledger: {
        rulesAdopted,
        daysWithoutAdoption,
        precedents: s.ledger.precedents + gone.length,
        commentsSeen: s.ledger.commentsSeen + comments.length
      }
    };
  }

  // src/application/bills.ts
  function onlyBills(cs) {
    return cs.flatMap((c) => {
      const t2 = canonicalBill(c.body);
      return t2 ? [{ ...c, body: t2 }] : [];
    });
  }
  function lawsInForce(s) {
    const community = [...s.active].sort((a, b) => b.adoptedDay - a.adoptedDay).map((r) => ({ text: r.text, daysLeft: r.adoptedDay + r.lifespanDays - s.day, house: false }));
    return [...community, ...houseLaws(s.day, community.map((l) => l.text)).map((text) => ({ text, daysLeft: 1, house: true }))];
  }
  function floor(s, cs) {
    const seen = /* @__PURE__ */ new Set();
    return onlyBills(cs).filter((c) => eligible(c, s.active)).sort((a, b) => b.score - a.score || a.seq - b.seq).filter((c) => !seen.has(c.body) && seen.add(c.body)).slice(0, 3).map((c) => ({ text: c.body, score: c.score }));
  }

  // src/client/demo.ts
  var BILLS = [
    [["Ban red", 12], ["Ban stars", 7]],
    [["Allow red stars", 15], ["Ban odd", 9]],
    [["Ban even triangles", 11], ["Ban green", 10]],
    [["Ban blue squares", 14], ["Allow red", 8]],
    [["Allow even blue squares", 9], ["Ban yellow", 5]],
    [["Ban yellow circles", 18], ["Ban odd stars", 13]]
  ];
  var FLOOR = [["Ban odd stars", 14], ["Allow yellow", 12], ["Ban green squares", 6]];
  var toComments = (xs) => xs.map(([body, score], seq) => ({ id: `${body}`, author: "sample", body, score, seq, removed: false }));
  function practice() {
    let s = initialState();
    for (const b of BILLS) s = advance(s, onlyBills(toComments(b)));
    return {
      day: s.day,
      open: true,
      laws: lawsInForce(s),
      floor: floor(s, toComments(FLOOR)),
      adopted: s.ledger.rulesAdopted,
      retired: s.ledger.precedents,
      plays: 0,
      demo: true
    };
  }

  // src/client/view.ts
  var esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  var INK = { red: "#c8321f", blue: "#1f5fae", green: "#2c7a3f", yellow: "#e0a800" };
  var PATHS = {
    circle: '<circle cx="60" cy="60" r="50"/>',
    square: '<rect x="14" y="14" width="92" height="92" rx="4"/>',
    triangle: '<path d="M60 10 112 104H8z"/>',
    star: '<path d="m60 6 15 36 39 3-30 25 9 38-33-20-33 20 9-38L6 45l39-3z"/>'
  };
  var name = (e) => `${e.color} ${e.shape} ${e.number}`;
  var lawList = (t2, hit = null, days = true) => `<ol>${t2.laws.map((l) => {
    const tag = days === true ? l.house ? "house law" : `${l.daysLeft} day${l.daysLeft === 1 ? "" : "s"} left` : days === "house" && l.house ? "house" : "";
    return `<li${l.text === hit ? ' class="hit"' : ""}><span>${esc(l.text)}</span>${tag ? `<small>${tag}</small>` : ""}</li>`;
  }).join("")}</ol>`;
  var figure = (e, number) => `<svg viewBox="0 0 120 120" fill="${INK[e.color]}" stroke="#1d1a14" stroke-width="3" role="img" aria-label="${name(e)}">${PATHS[e.shape]}` + (number ? `<text x="60" y="${e.shape === "triangle" ? 92 : 72}" stroke="none" fill="${e.color === "yellow" ? "#1d1a14" : "#fff"}">${e.number}</text>` : "") + "</svg>";
  var exhibit = (e, stamp = "") => `<div class="desk"><div class="tag">${figure(e, true)}<p>${name(e)}</p></div>${stamp}</div>`;
  var beats = (t2, law, e) => {
    const texts = t2.laws.map((l) => l.text), b = parseBill(law);
    const old = b && texts.slice(texts.indexOf(law) + 1).find((x2) => {
      const o = parseBill(x2);
      return !!o && o.verdict !== b.verdict && matches(o, e);
    });
    return old ? ` beats older "${esc(old)}"` : "";
  };
  var stampOf = (v) => `<span class="stamp ${v === "ban" ? "b" : "a"}">${v === "ban" ? "BANNED" : "ALLOWED"}</span>`;
  function sample(laws) {
    for (const color of COLORS) for (const shape of SHAPES) for (let number = 1; number <= 9; number++) {
      const e = { color, shape, number };
      if (judge(laws, e).law === laws[0]) return e;
    }
    return null;
  }
  var sheet = (g2) => `<div class="sheet">${g2.exhibits.map((e, i) => {
    const h = g2.history[i];
    return `<div class="cell ${h ? h.ok ? "hit" : "miss" : "none"}" aria-label="${name(e)}: ${h ? h.ok ? "right" : "wrong" : "not ruled"}">${h ? figure(e, false) + (h.ok ? "✓" : "✗") : ""}</div>`;
  }).join("")}</div>`;
  var rank = (correct) => correct >= 12 ? "Chief Justice" : correct >= 10 ? "Senior Judge" : correct >= 7 ? "Judge" : "Clerk";
  var pips = (g2) => `<div class="pips" aria-hidden="true">${g2.exhibits.map((_, i) => {
    const h = g2.history[i];
    return `<i class="pip${h ? h.ok ? " ok" : " no" : i === g2.index ? " now" : ""}"></i>`;
  }).join("")}</div>`;
  var firstMiss = (g2) => {
    const m = g2.history.find((h) => !h.ok);
    if (!m) return "";
    const right = m.verdict === "ban" ? "allow" : "ban";
    return ` First miss: ${name(m.exhibit)}. ${m.law ? `"${esc(m.law)}" ${right === "ban" ? "bans" : "allows"} it.` : "No law covers it, so allow."}`;
  };
  var floorOf = (t2) => `<ol>${t2.floor.map((f) => `<li><span>${esc(f.text)}</span><small>${f.score} ${f.score === 1 ? "point" : "points"}</small></li>`).join("")}</ol>`;
  var tally = (t2) => t2.adopted || t2.retired ? ` ${t2.adopted} ${t2.adopted === 1 ? "law" : "laws"} passed, ${t2.retired} retired.` : "";
  var withFiled = (t2, text) => t2.floor.some((f) => f.text === text) ? t2 : { ...t2, floor: [...t2.floor, { text, score: 1 }].sort((a, b) => b.score - a.score).slice(0, 3) };
  function draftText(d) {
    return d.parity || d.color || d.shape ? billText(d) : null;
  }
  var hint = (t2) => `Ban or Allow it. The newer law wins: it sits higher. If no law covers it, allow.${t2.laws.some((l) => /\b(even|odd)\b/i.test(l.text)) ? " Even/odd means its number." : ""}`;
  function render(t2, g2, x2) {
    if (!t2.open) return `<p class="kick">Day ${t2.postDay ?? t2.day} docket</p><h1>Court adjourned</h1><p>This docket is closed. Open today's post to rule on Day ${t2.day}.</p>
<p class="kick">Laws that day</p>${lawList(t2, null, false)}${t2.floor.length ? `<p class="kick">Leading bills, by upvotes</p>${floorOf(t2)}` : ""}${tally(t2) ? `<p>${tally(t2)}</p>` : ""}${t2.todayPostId ? `<div class="bar"><button class="go" id="today">Go to today's court</button></div>` : ""}`;
    if (g2.phase === "ready") {
      const e = sample(t2.laws.map((l) => l.text));
      return `<p class="kick">Day ${t2.day}${t2.demo ? " · Practice court, sample laws" : ""}</p><h1>Rule Court</h1>
<p>Rule on 12 exhibits in 60 seconds. If two laws clash, the newer one wins: it sits higher on the list.</p>${lawList(t2, t2.laws[0].text)}
${e ? `<p class="note sample"><span class="mini">${figure(e, true)}</span><span>Sample exhibit: ${name(e)}</span>${stampOf(judge([t2.laws[0].text], e).verdict)}</p>` : ""}
<p>${t2.laws.some((l) => /\b(even|odd)\b/i.test(l.text)) ? "Even/odd means the exhibit's number. " : ""}Then write tomorrow's law, like "Ban even red circles".</p>
<div class="bar"><button class="go" id="start">Take the bench</button></div>`;
    }
    if (g2.phase === "play") {
      const prev = g2.history.at(-1);
      const n = !prev || g2.last === null ? "" : g2.last === "right" ? `<span class="ok">Upheld.</span> ${name(prev.exhibit)}: ${prev.law ? `"${esc(prev.law)}"${beats(t2, prev.law, prev.exhibit)}` : "no law covers it."}` : `<span class="bad">Overturned.</span> ${g2.last.law ? `"${esc(g2.last.law)}": ${g2.last.right} the ${name(g2.last.exhibit)}.` : `No law covers the ${name(g2.last.exhibit)}: allow.`}`;
      return `<p class="kick">Exhibit ${g2.index + 1} of ${g2.exhibits.length} · <span id="clock"></span></p><div class="timer"><i id="fuse"></i></div>${pips(g2)}${lawList(t2, prev?.law ?? null, "house")}
${exhibit(g2.exhibits[g2.index])}
<p class="note" aria-live="polite">${prev ? `<span class="mini">${figure(prev.exhibit, true)}</span>${stampOf(prev.verdict)}` : ""}<span>${prev ? n : hint(t2)}</span></p><div class="bar"><button class="ban" data-v="ban">Ban</button><button class="allow" data-v="allow">Allow</button></div>`;
    }
    if (x2.building) {
      const row = (k, vals, cur) => `<div class="picks">${vals.map((v) => `<button data-k="${k}" data-val="${v}" aria-pressed="${cur === v}">${v}</button>`).join("")}</div>`;
      const txt = draftText(x2.draft);
      return `<p class="kick">Write tomorrow's law</p><h1>${txt ? esc(txt) : "Pick a target"}</h1>
${row("verdict", ["ban", "allow"], x2.draft.verdict)}${row("parity", PARITIES, x2.draft.parity)}${row("color", COLORS, x2.draft.color)}${row("shape", SHAPES, x2.draft.shape)}
${x2.error ? `<p class="bad">${esc(x2.error)}</p>` : ""}${x2.error ? "" : "<p>Posted by the Rule Court app as a comment on today's post. The top bill is law tomorrow.</p>"}
<div class="bar"><button id="back">Back</button><button class="go" id="file" ${txt ? "" : "disabled"}>File this bill</button></div>`;
    }
    const floorList = t2.floor.length ? floorOf(t2) : "<p>No bills yet. Yours would lead.</p>";
    const expiring = t2.laws.filter((l) => !l.house && l.daysLeft === 1).map((l) => `"${esc(l.text)}"`).join(", ");
    return `<p class="kick">Day ${t2.day} ruling${x2.streak ? ` · ${x2.streak}-day streak` : ""}</p><div class="verdict"><p class="big">${g2.correct} of ${g2.exhibits.length}</p><span class="rank${g2.correct >= 10 ? " top" : ""}">${rank(g2.correct)}</span></div>${sheet(g2)}
<p>✓ right, ✗ wrong. ${(g2.elapsedMs / 1e3).toFixed(1)} seconds.${firstMiss(g2)}${x2.replay ? " Replay, not counted: only your first ruling today counts." : ""}${x2.plays ? ` ${x2.plays} ${x2.plays === 1 ? "judge today averages" : "judges today average"} ${x2.courtAccuracy}%.` : ""}${tally(t2)}${expiring ? ` Expires tonight: ${expiring}.` : ""}</p>
${x2.error ? `<p class="bad">${esc(x2.error)}</p>` : ""}<p class="kick">Leading bills for tomorrow, by upvotes</p>${floorList}
${x2.filed ? `<p class="ok">${t2.demo ? "Practice only, not posted" : "Filed"}: ${esc(x2.filed)}</p>` : ""}
${!t2.demo && x2.shared ? '<p class="ok">Posted to the comments by the Rule Court app.</p>' : ""}
<div class="bar">${!t2.demo && !x2.shared ? '<button id="share">Post my grid</button>' : ""}<button class="go" id="build">${x2.filed ? "Write another bill" : "Write a bill"}</button></div>`;
  }

  // src/client/main.ts
  var root = document.getElementById("app");
  var t = practice();
  var g = newGame(t.day, t.laws.map((l) => l.text));
  var x = { draft: { verdict: "ban" }, filed: "", error: "", building: false, streak: 0, courtAccuracy: 0, plays: 0 };
  var sent = false;
  async function post(path, body) {
    const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error ?? "The court is busy. Try again.");
    return j;
  }
  async function goToPost(id) {
    try {
      (await Promise.resolve().then(() => (init_devvitNav(), devvitNav_exports))).toPost(id);
    } catch {
      x.error = "Open today's post from the subreddit.";
      paint();
    }
  }
  async function send() {
    if (sent || t.demo) return;
    sent = true;
    try {
      Object.assign(x, await post("/api/finish", { correct: g.correct }));
    } catch (e) {
      x.error = `Score not saved: ${e.message}`;
    }
    paint();
  }
  function clock() {
    const el = document.getElementById("clock");
    const left = Math.max(0, LIMIT_MS - (Date.now() - g.startedAt));
    if (el) el.textContent = `${Math.ceil(left / 1e3)} s`;
    const fuse = document.getElementById("fuse");
    if (fuse) fuse.style.width = `${100 * left / LIMIT_MS}%`;
  }
  function paint() {
    root.innerHTML = render(t, g, x);
    clock();
    const on = (sel, fn) => root.querySelectorAll(sel).forEach((el) => el.addEventListener("click", () => fn(el)));
    on("#start", () => {
      g = start(g, Date.now());
      paint();
    });
    on("[data-v]", (el) => {
      g = rule(g, el.dataset.v, Date.now());
      paint();
      if (g.phase === "done") void send();
    });
    on("#today", () => {
      if (t.todayPostId) void goToPost(t.todayPostId);
    });
    on("#share", async (el) => {
      el.disabled = true;
      try {
        await post("/api/share", { correct: g.correct, elapsedMs: g.elapsedMs, marks: g.history.map((h) => h.ok) });
        x.shared = true;
        x.error = "";
      } catch (e) {
        x.error = `Not shared: ${e.message}`;
      }
      paint();
    });
    on("#back", () => {
      x.building = false;
      x.error = "";
      paint();
    });
    on("#build", () => {
      x.building = true;
      x.error = "";
      paint();
    });
    on("[data-k]", (el) => {
      const d = x.draft, k = el.dataset.k, v = el.dataset.val;
      d[k] = d[k] === v && k !== "verdict" ? void 0 : v;
      paint();
    });
    on("#file", async (el) => {
      const text = draftText(x.draft);
      if (!text) return;
      el.disabled = true;
      try {
        x.filed = t.demo ? text : (await post("/api/bill", { text })).text;
        x.building = false;
        x.error = "";
        if (!t.demo) t = withFiled(t, x.filed);
      } catch (e) {
        x.error = e.message;
      }
      paint();
    });
  }
  setInterval(() => {
    if (g.phase !== "play") return;
    g = tick(g, Date.now());
    if (g.phase === "done") {
      paint();
      void send();
    } else clock();
  }, 250);
  async function boot() {
    if (typeof fetch === "function") {
      try {
        const r = await fetch("/api/today");
        if (r.status !== 404) {
          if (!r.ok) throw new Error("down");
          t = await r.json();
          g = newGame(t.day, t.laws.map((l) => l.text));
        }
      } catch {
        root.innerHTML = "<h1>The court is out</h1><p>Today's laws did not load. Close the post and open it again.</p>";
        return;
      }
    }
    paint();
  }
  void boot();
})();
