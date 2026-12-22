-- Migration 013: Align service_requests_status_check with HQ triage workflow statuses
ALTER TABLE service_requests
  DROP CONSTRAINT IF EXISTS service_requests_status_check;

ALTER TABLE service_requests
  ADD CONSTRAINT service_requests_status_check
  CHECK (status IN ('Submitted','In Review','In review','Walkthrough Scheduled','Quoted','Completed','Declined','Closed'));
