export type TeamActorRole = "ADMIN" | "LEADER" | "MEMBER" | "PENDING" | "NONE";

export interface TeamPermissionUser {
  id: string;
  role: string;
}

export interface TeamPermissionTeam {
  id: string;
  leaderId: string;
}

export interface TeamPermissionMember {
  userId: string;
  role: string;
  status: string;
}

export interface TeamPermissions {
  actorRole: TeamActorRole;
  isAdmin: boolean;
  isLeader: boolean;
  isMember: boolean;
  isPending: boolean;
  canViewTeam: boolean;
  canEditSettings: boolean;
  canManageRequests: boolean;
  canAssignRoles: boolean;
  canRemoveMembers: boolean;
  canTransferLeadership: boolean;
  canLeaveTeam: boolean;
  leaveBlockedReason: string | null;
  canDeleteTeam: boolean;
}

export const TEAM_MEMBER_ROLES = [
  { value: "VICE_LEADER", labelUz: "Yordamchi", labelRu: "Помощник (Зам.)" },
  { value: "DEVELOPER", labelUz: "Dasturchi", labelRu: "Разработчик" },
  { value: "DESIGNER", labelUz: "Dizayner", labelRu: "Дизайнер" },
  { value: "ANALYST", labelUz: "Tahlilchi / Tadqiqotchi", labelRu: "Аналитик" },
  { value: "SPEAKER", labelUz: "Spiker / Taqdimotchi", labelRu: "Спикер" },
  { value: "MEMBER", labelUz: "Jamoa a'zosi", labelRu: "Участник" },
] as const;

export const TEAM_STATUS_OPTIONS = [
  { value: "RECRUITING", labelUz: "A'zo qabul qilmoqda", labelRu: "Набор открыт" },
  { value: "ACTIVE", labelUz: "Faol ishlamoqda", labelRu: "Активна" },
  { value: "CLOSED", labelUz: "Qabul yopilgan", labelRu: "Набор закрыт" },
] as const;

/**
 * Markazlashgan jamoa huquqlari algoritmi (Backend + Frontend uchun yagona manba).
 *
 * Qoidalar:
 * 1. DEPT_ADMIN / SUPER_ADMIN -> to'liq nazorat (tahrirlash, so'rovlar, rollar, sardor tayinlash, o'chirish).
 * 2. LEADER (team.leaderId === user.id) -> guruh sozlamalari, a'zo so'rovlari, rollar, a'zo chiqarish, sardorlikni topshirish.
 *    Chegara qoidasi: Jamoada boshqa ACCEPTED a'zolar bor bo'lsa, sardor avval sardorlikni topshirmasdan chiqib keta olmaydi.
 * 3. MEMBER (ACCEPTED) -> ko'rish va mustaqil jamoadan chiqish.
 * 4. PENDING -> kutilayotgan so'rovni ko'rish va bekor qilish.
 */
export function evaluateTeamPermissions(
  user: TeamPermissionUser | null | undefined,
  team: TeamPermissionTeam,
  members: TeamPermissionMember[]
): TeamPermissions {
  if (!user) {
    return {
      actorRole: "NONE",
      isAdmin: false,
      isLeader: false,
      isMember: false,
      isPending: false,
      canViewTeam: true,
      canEditSettings: false,
      canManageRequests: false,
      canAssignRoles: false,
      canRemoveMembers: false,
      canTransferLeadership: false,
      canLeaveTeam: false,
      leaveBlockedReason: null,
      canDeleteTeam: false,
    };
  }

  const isAdmin = user.role === "DEPT_ADMIN" || user.role === "SUPER_ADMIN";
  const isLeader = team.leaderId === user.id;

  const myRecord = members.find((m) => m.userId === user.id);
  const isAcceptedRecord = myRecord?.status === "ACCEPTED";
  const isPending = myRecord?.status === "PENDING";
  const isMember = isLeader || isAcceptedRecord;

  const otherAcceptedCount = members.filter(
    (m) => m.status === "ACCEPTED" && m.userId !== user.id
  ).length;

  let actorRole: TeamActorRole = "NONE";
  if (isLeader) {
    actorRole = "LEADER";
  } else if (isAdmin) {
    actorRole = "ADMIN";
  } else if (isAcceptedRecord) {
    actorRole = "MEMBER";
  } else if (isPending) {
    actorRole = "PENDING";
  }

  const canManage = isLeader || isAdmin;
  const canTransferLeadership = canManage && otherAcceptedCount > 0;

  let canLeaveTeam = false;
  let leaveBlockedReason: string | null = null;

  if (isPending) {
    canLeaveTeam = true;
  } else if (isLeader) {
    if (otherAcceptedCount > 0) {
      canLeaveTeam = false;
      leaveBlockedReason =
        "Jamoadan chiqishdan avval sardorlikni boshqa a'zoga topshirishingiz kerak.";
    } else {
      canLeaveTeam = true;
    }
  } else if (isAcceptedRecord) {
    canLeaveTeam = true;
  }

  return {
    actorRole,
    isAdmin,
    isLeader,
    isMember,
    isPending,
    canViewTeam: true,
    canEditSettings: canManage,
    canManageRequests: canManage,
    canAssignRoles: canManage,
    canRemoveMembers: canManage,
    canTransferLeadership,
    canLeaveTeam,
    leaveBlockedReason,
    canDeleteTeam: isAdmin,
  };
}
