ALTER TABLE "user" ADD COLUMN "mail_bookings" boolean NOT NULL DEFAULT true;
--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN "reminded_at" timestamp with time zone;
