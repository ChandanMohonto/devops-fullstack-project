#!/bin/bash
# Updates VITE_BASE_URL in frontend .env.docker with current EC2 node IP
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

file_to_find="../frontend/.env.docker"
current_url=$(cat $file_to_find)

if [[ "$current_url" != "VITE_BASE_URL=\"http://${ipv4_address}:31100\"" ]]; then
  if [ -f $file_to_find ]; then
    sed -i -e "s|VITE_BASE_URL.*|VITE_BASE_URL=\"http://${ipv4_address}:31100\"|g" $file_to_find
    echo "Updated VITE_BASE_URL to http://${ipv4_address}:31100"
  else
    echo "ERROR: File not found: $file_to_find"
    exit 1
  fi
else
  echo "VITE_BASE_URL already up to date."
fi
