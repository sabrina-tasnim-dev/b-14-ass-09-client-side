import { cn } from "cn"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import RoleBadge from "@/components/dashboard/admin/users/RoleBadge"
import UserRoleMenu from "@/components/dashboard/admin/users/UserRoleMenu"
import { formatDate } from "@/lib/customer-dashboard"

function userInitials(name) {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

function UserAvatar({ user }) {
  return (
    <Avatar className="size-9 shrink-0">
      {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
      <AvatarFallback className="bg-teal/15 font-medium text-teal-hover">
        {userInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  )
}

function UsersTable({ users, currentUserId, highlightId, onRoleSelect }) {
  return (
    <div className="hidden md:block">
      <table className="w-full table-fixed text-left text-sm">
        <thead>
          <tr className="border-b border-line text-xs font-medium uppercase tracking-wide text-ash">
            <th className="w-[20%] py-3 pl-5 pr-3">User</th>
            <th className="w-[16%] px-3 py-3">Email</th>
            <th className="w-[13%] px-3 py-3">Phone</th>
            <th className="w-[13%] px-3 py-3">Area</th>
            <th className="w-[11%] px-3 py-3">Role</th>
            <th className="w-[12%] px-3 py-3">Joined</th>
            <th className="w-[15%] py-3 pl-3 pr-5">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {users.map((user) => (
            <tr
              key={user.id}
              className={cn(
                "hover:bg-surface",
                highlightId === user.id && "bg-teal-light/40"
              )}
            >
              <td className="py-3.5 pl-5 pr-3 align-top">
                <div className="flex items-center gap-3">
                  <UserAvatar user={user} />
                  <p className="min-w-0 font-medium leading-snug break-words text-navy">
                    {user.name}
                  </p>
                </div>
              </td>
              <td className="px-3 py-3.5 align-top break-words text-ash">
                {user.email}
              </td>
              <td className="px-3 py-3.5 align-top break-words text-ash">
                {user.phone}
              </td>
              <td className="px-3 py-3.5 align-top break-words text-ash">
                {user.area}
              </td>
              <td className="px-3 py-3.5 align-top">
                <RoleBadge role={user.role} />
              </td>
              <td className="px-3 py-3.5 align-top text-ash">
                {formatDate(user.joinedAt)}
              </td>
              <td className="py-3.5 pl-3 pr-5 align-top">
                <UserRoleMenu
                  user={user}
                  currentUserId={currentUserId}
                  onSelect={onRoleSelect}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function UserCardList({ users, currentUserId, highlightId, onRoleSelect }) {
  return (
    <ul className="flex flex-col gap-3">
      {users.map((user) => (
        <li
          key={user.id}
          className={cn(
            "rounded-xl border border-line bg-white p-4",
            highlightId === user.id && "border-teal/40 bg-teal-light/40"
          )}
        >
          <div className="flex items-start gap-3">
            <UserAvatar user={user} />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="min-w-0 font-medium leading-snug break-words text-navy">
                  {user.name}
                </p>
                <RoleBadge role={user.role} />
              </div>
              <p className="mt-0.5 break-all text-xs text-ash">{user.email}</p>
            </div>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-ash">
            <div>
              <dt className="font-medium">Phone</dt>
              <dd className="mt-0.5 break-words">{user.phone}</dd>
            </div>
            <div>
              <dt className="font-medium">Area</dt>
              <dd className="mt-0.5 break-words">{user.area}</dd>
            </div>
            <div>
              <dt className="font-medium">Joined</dt>
              <dd className="mt-0.5">{formatDate(user.joinedAt)}</dd>
            </div>
          </dl>

          <div className="mt-3 border-t border-line pt-3">
            <UserRoleMenu
              user={user}
              currentUserId={currentUserId}
              onSelect={onRoleSelect}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function UsersList({
  users,
  currentUserId,
  highlightId,
  onRoleSelect,
}) {
  return (
    <section
      className="rounded-xl border border-line bg-white shadow-[0_1px_3px_rgba(36,59,83,0.06)]"
      aria-label="Users list"
    >
      <div className="border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-navy">All Users</h2>
        <p className="mt-0.5 text-xs text-ash">
          {users.length} user{users.length === 1 ? "" : "s"} shown
        </p>
      </div>

      <UsersTable
        users={users}
        currentUserId={currentUserId}
        highlightId={highlightId}
        onRoleSelect={onRoleSelect}
      />
      <div className="p-5 md:hidden">
        <UserCardList
          users={users}
          currentUserId={currentUserId}
          highlightId={highlightId}
          onRoleSelect={onRoleSelect}
        />
      </div>
    </section>
  )
}
