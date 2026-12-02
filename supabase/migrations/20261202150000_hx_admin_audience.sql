-- Admin: tell apart you, other people and bots/test browsers; devices; mark your own devices.
alter table public.players add column if not exists is_owner boolean not null default false;
-- functions hx_kind(ua, owner), hx_device(ua), hx_admin_set_owner(player, on), hx_mark_owner_device(token), hx_admin_audience()
-- and hx_admin_stats() recent rows carry "kind". All admin functions check public.hx_is_owner(). Applied via the Supabase MCP.
-- later: hx_admin_audience() also returns per player days active, avg/longest session, missions/nights/battles/errors/feedback/scores,
-- plus 'hours' (sessions by hour, Berlin time) and 'days' (other players per day); hx_admin_player(id) lists a player's last 25 sessions with events.
