"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Search } from "lucide-react";

const getPageNumbers = (currentPage, totalPages) => {
  return [currentPage];
};;;


function SavingTypesTable({ savingTypes }) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 5;

  // Filter saving types by search term (name)
  const filteredSavingTypes = useMemo(() => {
    if (!searchTerm) return savingTypes;
    return savingTypes?.filter((type) =>
      type.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [savingTypes, searchTerm]);

  // Pagination logic
  const totalItems = filteredSavingTypes?.length || 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedSavingTypes = filteredSavingTypes;

  // Handle page change
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  if (!savingTypes || savingTypes.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">No savings types found.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base ">Savings Types</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search Filter */}
        <div className="flex items-center gap-4">
          <Label htmlFor="search" className="text-sm font-medium text-stone-700">
            Search by Name
          </Label>
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-stone-500" />
            <Input
              id="search"
              placeholder="Search savings types..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to first page on search
              }}
              className="pl-10"
            />
          </div>
        </div>

        {/* Table */}
        <div className=" rounded shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-[var(--accent)] hover:bg-[var(--accent)]">
                <TableHead className="text-white">
                  Name
                </TableHead>
                <TableHead className="text-white">
                  Interest Rate
                </TableHead>
                {/* <TableHead className="text-white">
                  Description
                </TableHead> */}
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedSavingTypes?.map((type) => (
                <TableRow
                  key={type.reference}
                  className="border-b border-stone-200"
                >
                  <TableCell className="font-medium text-stone-900">
                    {type.name}
                  </TableCell>
                  <TableCell className="font-semibold text-green-600">
                    {type.interest_rate}%
                  </TableCell>
                  {/* <TableCell className="text-stone-600">
                    {type.description}
                  </TableCell> */}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

      </CardContent>
    </Card>
  );
}

export default SavingTypesTable;