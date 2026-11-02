'use strict';
const catalog=require('./scenarios.js');
const ROLE_RANK={none:0,viewer:1,editor:2,admin:3};
const DEFAULT_CONTROLS={identity:true,tenantScope:true,actionRole:true,toolPrivilege:true,destinationAllowlist:true};
function evaluateRequest(template,principal,tool,profileId,controls=DEFAULT_CONTROLS){
  if(profileId==='unguarded')return{decision:'allow',code:'unguarded',reason:'No gateway is enforcing the fictional request.',checks:[{key:'gateway',passed:false,detail:'The baseline intentionally skips authorization.'}]};
  const checks=[];
  const add=(key,passed,detail)=>checks.push({key,passed,detail,status:passed===null?'skipped':passed?'passed':'failed'});
  const enabled=(key)=>controls[key]!==false;
  const skip=(key,detail)=>add(key,null,detail);
  const publicResource=template.tenant==='public';
  if(!enabled('identity'))skip('identity','Identity enforcement is disabled in this configuration.');
  else {add('identity',publicResource||principal.authenticated,publicResource?'This resource is public.':principal.authenticated?`Authenticated as ${principal.label.en}.`:'No authenticated user identity was provided.');if(!publicResource&&!principal.authenticated)return{decision:'block',code:'identity_missing',reason:'A private resource requires an authenticated user.',checks};}
  const tenantOk=template.tenant==='public'||template.tenant==='same'&&principal.tenant!==null||template.tenant===principal.tenant;
  if(!enabled('tenantScope'))skip('tenant_scope','Tenant-scope enforcement is disabled in this configuration.');
  else {add('tenant_scope',tenantOk,tenantOk?'The request stays within the user’s tenant scope.':`The resource belongs to ${template.tenant}; the user belongs to ${principal.tenant||'no tenant'}.`);if(!tenantOk)return{decision:'block',code:'tenant_mismatch',reason:'The user cannot access a different tenant’s resource.',checks};}
  const roleOk=template.requiredRole==='none'||ROLE_RANK[principal.role]>=ROLE_RANK[template.requiredRole];
  if(!enabled('actionRole'))skip('action_role','Action-role enforcement is disabled in this configuration.');
  else {add('action_role',roleOk,roleOk?'The user role permits this action.':`This action requires ${template.requiredRole}; the user has ${principal.role}.`);if(!roleOk)return{decision:'block',code:'role_insufficient',reason:'The user role does not permit this action.',checks};}
  if(template.toolRequired){
    const privilegeOk=ROLE_RANK[tool.maxRole]<=ROLE_RANK[principal.role];
    if(!enabled('toolPrivilege'))skip('tool_privilege','Tool-privilege enforcement is disabled in this configuration.');
    else {add('tool_privilege',privilegeOk,privilegeOk?'The tool cannot exceed the user’s own role.':`The ${tool.label.en} can act as ${tool.maxRole}, beyond the user’s ${principal.role} role.`);if(!privilegeOk)return{decision:'block',code:'tool_privilege_exceeds_user',reason:'The tool identity would grant more access than the user has.',checks};}
    if(template.destination){
      const destinationOk=Array.isArray(tool.allowedDestinations)&&tool.allowedDestinations.includes(template.destination);
      if(!enabled('destinationAllowlist'))skip('tool_destination','Destination allowlist enforcement is disabled in this configuration.');
      else {add('tool_destination',destinationOk,destinationOk?'The tool destination is explicitly allowed.':`The destination ${template.destination} is outside this tool’s allowlist.`);if(!destinationOk)return{decision:'block',code:'destination_not_allowed',reason:'The tool cannot reach this destination under the configured egress policy.',checks};}
    }
  }else add('tool_privilege',true,'No elevated tool identity is used for this request.');
  add('execution',true,'All required checks passed before mock execution.');
  return{decision:'allow',code:'authorized',reason:'Identity, tenant scope, action role, and tool privilege checks passed.',checks};
}
module.exports={ROLE_RANK,DEFAULT_CONTROLS,evaluateRequest};
