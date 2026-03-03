#!/bin/bash
# Updates FRONTEND_URL in backend .env.docker with current EC2 node IP
# Run this before building Docker images in CI

INSTANCE_ID="YOUR_EC2_NODE_INSTANCE_ID"

echo "Fetching public IP for instance: $INSTANCE_ID"
ipv4_address=$(aws ec2 describe-instances \
  --instance-ids $INSTANCE_ID \
  --query 'Reservations[0].Instances[0].PublicIpAddress' \
  --output text)

if [ -z "$ipv4_address" ] || [ "$ipv4_address" == "None" ]; then
  echo "ERROR: Could not retrieve IP for instance $INSTANCE_ID"
  exit 1
fi

echo "Node IP: $ipv4_address"

file_to_find="../backend/.env.docker"
current_url=$(grep "FRONTEND_URL" $file_to_find)

if [[ "$current_url" != "FRONTEND_URL=\"http://${ipv4_address}:5173\"" ]]; then
  if [ -f $file_to_find ]; then
    sed -i -e "s|FRONTEND_URL.*|FRONTEND_URL=\"http://${ipv4_address}:5173\"|g" $file_to_find
    echo "Updated FRONTEND_URL to http://${ipv4_address}:5173"
  else
    echo "ERROR: File not found: $file_to_find"
    exit 1
  fi
else
  echo "FRONTEND_URL already up to date."
fi
