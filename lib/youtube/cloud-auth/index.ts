export {
  YOUTUBE_OAUTH_CLIENT_JSON_ENV,
  YOUTUBE_TOKEN_JSON_ENV,
  inspectEnvOAuthJson,
  serialiseInspectionForLogs,
  type EnvOAuthJsonInspection,
} from "./env-oauth-json"
export {
  AUTH_VERIFY_LIVE_ENV,
  DIRECTOR_NAMED_CHANNEL,
  HISTORICAL_CHANNEL_TITLE,
  HISTORICAL_CHANNEL_ID,
  HISTORICAL_CHANNEL_CUSTOM_URL,
  isAuthVerifyLiveAuthorised,
  runYoutubeAuthVerification,
  formatAuthVerificationReport,
  authVerificationExitCode,
  sanitisedAuthReportRequiresFailure,
  type AuthFailureClass,
  type AuthVerificationProvider,
  type AuthVerificationResult,
  type PublicChannelObservation,
} from "./auth-verification"
export {
  createLiveGoogleAuthProvider,
  classifyGoogleAuthError,
  type ClassifiedGoogleAuthError,
} from "./live-google-provider"
export {
  AUTH_VERIFY_RUN_ATTEMPT_ENV,
  classifyRunAttempt,
  isFirstWorkflowAttempt,
} from "./run-attempt"
export {
  evaluateVerificationJobAdmission,
  type VerificationJobAdmissionInput,
  type VerificationJobAdmissionResult,
} from "./verification-job-admission"
export {
  AUTH_VERIFY_AUTHORISED_BRANCH,
  AUTH_VERIFY_APPROVAL_PHRASE,
  AUTH_VERIFY_APPROVAL_NONCE,
  AUTH_VERIFY_WORKFLOW_ENABLED_ENV,
  evaluateVerificationGate,
  evaluateVerificationPreconditions,
  type VerificationGateInput,
  type VerificationGateResult,
} from "./verification-gate"
export {
  AUTH_VERIFY_APPROVAL_CONSUMED_ENV,
  AUTH_VERIFY_CONSUMPTION_REF,
  consumeApprovalAtomically,
  createGitHubRefClient,
  credentialMappingAuthorised,
  type ApprovalConsumptionResult,
  type ApprovalConsumptionStatus,
  type GitRefClient,
} from "./approval-consumption"
export {
  DIRECTOR_CONFIRMED_OAUTH_CLIENT_NAME,
  DIRECTOR_CONFIRMED_CLIENT_TYPE,
  DIRECTOR_CONFIRMED_CLOUD_PROJECT_NAME,
  compareLocalClientIdentity,
  formatClientIdentityComparison,
  clientIdentityExitCode,
  comparisonOutputLeaksSecrets,
  clientIdFingerprint,
  type ClientIdentityComparison,
  type ClientIdentityComparisonInput,
  type ClientIdentityVerdict,
  type IdentityClassifications,
  type SanitisedClientIdentity,
} from "./client-identity-comparison"
